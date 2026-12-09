import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
  type QueryCtx,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { requireGroupRole } from "./lib/access";
import {
  TRANSLATED_TABLES,
  queueSpanish,
  sameText,
  sourceText,
  translationReady,
  type TranslatedTable,
} from "./lib/spanish";
import { vSpanish } from "./lib/groups";

/* Machine translation through DeepL. Every save of parent-facing text
   schedules `run`, which translates English to Spanish and stores it in the
   row's `es` field. Needs DEEPL_API_KEY on the deployment (a free-tier key
   ends in ":fx"). With no key, pages fall back to English. */

const vTable = v.union(...TRANSLATED_TABLES.map((t) => v.literal(t)));

async function deepl(
  texts: string[],
  from: "EN" | "ES",
  to: "ES" | "EN-US",
): Promise<string[]> {
  const key = process.env.DEEPL_API_KEY;
  if (!key) throw new Error("DEEPL_API_KEY is not set");
  const host = key.endsWith(":fx")
    ? "https://api-free.deepl.com"
    : "https://api.deepl.com";
  const res = await fetch(`${host}/v2/translate`, {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: texts,
      source_lang: from,
      target_lang: to,
      preserve_formatting: true,
      // The rest of the Spanish site uses "usted"
      ...(to === "ES" ? { formality: "prefer_more" } : {}),
    }),
  });
  if (!res.ok) {
    throw new Error(`DeepL ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  const json = (await res.json()) as { translations: { text: string }[] };
  return json.translations.map((t) => t.text);
}

async function loadRow(ctx: QueryCtx, table: TranslatedTable, id: string) {
  const norm = ctx.db.normalizeId(table, id);
  if (norm === null) return null;
  return await ctx.db.get(norm);
}

export const load = internalQuery({
  args: { table: vTable, id: v.string() },
  returns: v.union(
    v.null(),
    v.object({ source: vSpanish, manual: v.boolean() }),
  ),
  handler: async (ctx, { table, id }) => {
    const doc = await loadRow(ctx, table, id);
    if (doc === null) return null;
    return {
      source: sourceText(table, doc),
      manual: doc.esManual === true,
    };
  },
});

export const save = internalMutation({
  args: { table: vTable, id: v.string(), source: vSpanish, es: vSpanish },
  returns: v.null(),
  handler: async (ctx, { table, id, source, es }) => {
    const doc = await loadRow(ctx, table, id);
    if (doc === null || doc.esManual) return null;
    // Edited again while we were translating; that save queued its own run
    if (!sameText(sourceText(table, doc), source)) return null;
    await ctx.db.patch(doc._id, { es } as never);
    return null;
  },
});

/** English to Spanish for one row. */
export const run = internalAction({
  args: { table: vTable, id: v.string() },
  returns: v.null(),
  handler: async (ctx, { table, id }) => {
    const row = await ctx.runQuery(internal.translate.load, { table, id });
    if (row === null || row.manual) return null;
    const keys = Object.keys(row.source);
    if (keys.length === 0) return null;
    const out = await deepl(
      keys.map((k) => row.source[k]),
      "EN",
      "ES",
    );
    const es: Record<string, string> = {};
    keys.forEach((k, i) => (es[k] = out[i]));
    await ctx.runMutation(internal.translate.save, {
      table,
      id,
      source: row.source,
      es,
    });
    return null;
  },
});

/**
 * A parent submitted an event in Spanish. Translate it to English so the
 * approver can read it, and keep the parent's own words as the Spanish.
 */
export const eventFromSpanish = internalAction({
  args: { id: v.id("events") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    const row = await ctx.runQuery(internal.translate.load, {
      table: "events",
      id,
    });
    if (row === null) return null;
    const keys = Object.keys(row.source);
    if (keys.length === 0) return null;
    const out = await deepl(
      keys.map((k) => row.source[k]),
      "ES",
      "EN-US",
    );
    const en: Record<string, string> = {};
    keys.forEach((k, i) => (en[k] = out[i]));
    await ctx.runMutation(internal.translate.saveEnglish, {
      id,
      original: row.source,
      en,
    });
    return null;
  },
});

export const saveEnglish = internalMutation({
  args: { id: v.id("events"), original: vSpanish, en: vSpanish },
  returns: v.null(),
  handler: async (ctx, { id, original, en }) => {
    const e = await ctx.db.get(id);
    if (e === null) return null;
    if (!sameText(sourceText("events", e), original)) return null;
    await ctx.db.patch(id, {
      title: en.title ?? e.title,
      body: en.body ?? e.body,
      place: {
        ...e.place,
        name: en.place ?? e.place.name,
        room: en.room ?? e.place.room,
      },
      es: original,
      esManual: true,
    });
    return null;
  },
});

/* --- Hand corrections from the dashboard --- */

async function requireEditor(
  ctx: QueryCtx,
  table: TranslatedTable,
  id: string,
) {
  const doc = await loadRow(ctx, table, id);
  if (doc === null) throw new ConvexError("Not found");
  const group =
    table === "groups"
      ? (doc as { slug: string }).slug
      : (doc as { group: string }).group;
  await requireGroupRole(ctx, group, table === "groups" ? "lead" : "editor");
  return doc;
}

/** The English, the Spanish, and whether a person wrote the Spanish. */
export const forRow = query({
  args: { table: vTable, id: v.string() },
  returns: v.object({
    source: vSpanish,
    es: vSpanish,
    manual: v.boolean(),
    auto: v.boolean(),
  }),
  handler: async (ctx, { table, id }) => {
    const doc = await requireEditor(ctx, table, id);
    return {
      source: sourceText(table, doc),
      es: doc.es ?? {},
      manual: doc.esManual === true,
      auto: translationReady(),
    };
  },
});

/** Save a person's Spanish. Machine translation leaves it alone after. */
export const setSpanish = mutation({
  args: { table: vTable, id: v.string(), es: vSpanish },
  returns: v.null(),
  handler: async (ctx, { table, id, es }) => {
    const doc = await requireEditor(ctx, table, id);
    const clean: Record<string, string> = {};
    for (const [k, text] of Object.entries(es)) {
      if (text.trim()) clean[k] = text.slice(0, 20000);
    }
    await ctx.db.patch(doc._id, { es: clean, esManual: true } as never);
    return null;
  },
});

/** Throw away hand-written Spanish and machine-translate again. */
export const retranslate = mutation({
  args: { table: vTable, id: v.string() },
  returns: v.null(),
  handler: async (ctx, { table, id }) => {
    const doc = await requireEditor(ctx, table, id);
    await ctx.db.patch(doc._id, { esManual: false } as never);
    await queueSpanish(ctx, table, doc._id as Id<TranslatedTable>);
    return null;
  },
});

/**
 * Translate everything that has no Spanish yet. Run once after setting
 * DEEPL_API_KEY: npx convex run translate:backfill [--prod]
 */
export const backfill = internalMutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    if (!translationReady()) return "Set DEEPL_API_KEY first.";
    let queued = 0;
    for (const table of TRANSLATED_TABLES) {
      const rows = await ctx.db.query(table).take(2000);
      for (const r of rows) {
        if (r.esManual || r.es) continue;
        await ctx.scheduler.runAfter(queued * 250, internal.translate.run, {
          table,
          id: r._id,
        });
        queued++;
      }
    }
    return `Queued ${queued} rows for translation.`;
  },
});
