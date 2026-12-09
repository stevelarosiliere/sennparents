import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { internal } from "../_generated/api";

/* Which text on each table gets translated. Keys are stable names the
   pages read back from `es` (see lib/i18n/loc.ts). */

export const TRANSLATED_TABLES = [
  "groups",
  "groupLinks",
  "events",
  "announcements",
  "asks",
  "donors",
] as const;
export type TranslatedTable = (typeof TRANSLATED_TABLES)[number];

type Row<T extends TranslatedTable> = Doc<T>;
type AnyRow = Doc<TranslatedTable>;

function put(out: Record<string, string>, key: string, value?: string) {
  if (value && value.trim()) out[key] = value;
}

/** The English text of a row, flattened to key -> text. */
export function sourceText(
  table: TranslatedTable,
  row: AnyRow,
): Record<string, string> {
  const doc = row as unknown;
  const out: Record<string, string> = {};
  switch (table) {
    case "groups": {
      const g = doc as Doc<"groups">;
      put(out, "name", g.name);
      put(out, "full", g.full);
      put(out, "blurb", g.blurb);
      put(out, "who", g.who);
      put(out, "infoNote", g.infoNote);
      for (const [k, text] of Object.entries(g.intros ?? {})) {
        put(out, `intro.${k}`, text);
      }
      g.contacts.forEach((c, i) => put(out, `contact.${i}`, c.role));
      break;
    }
    case "groupLinks": {
      const l = doc as Doc<"groupLinks">;
      put(out, "label", l.label);
      put(out, "note", l.note);
      put(out, "heading", l.heading);
      break;
    }
    case "events": {
      const e = doc as Doc<"events">;
      put(out, "title", e.title);
      put(out, "body", e.body);
      put(out, "place", e.place.name);
      put(out, "room", e.place.room);
      (e.slots ?? []).forEach((s, i) => put(out, `slot.${i}`, s.label));
      break;
    }
    case "announcements": {
      const a = doc as Doc<"announcements">;
      put(out, "title", a.title);
      put(out, "body", a.body);
      break;
    }
    case "asks": {
      const a = doc as Doc<"asks">;
      put(out, "title", a.title);
      put(out, "ask", a.ask);
      put(out, "cta", a.cta);
      break;
    }
    case "donors": {
      const d = doc as Doc<"donors">;
      put(out, "gave", d.gave);
      break;
    }
  }
  return out;
}

export function sameText(a: Record<string, string>, b: Record<string, string>) {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
}

/** True when DEEPL_API_KEY is set on the deployment. */
export function translationReady() {
  return Boolean(process.env.DEEPL_API_KEY);
}

/**
 * Translate a row after it's saved. Call after every insert or patch that
 * touches its text. Skips rows whose Spanish was corrected by hand.
 */
export async function queueSpanish<T extends TranslatedTable>(
  ctx: MutationCtx,
  table: T,
  id: Id<T>,
) {
  if (!translationReady()) return;
  const doc = (await ctx.db.get(id)) as Row<T> | null;
  if (doc === null || doc.esManual) return;
  await ctx.scheduler.runAfter(0, internal.translate.run, { table, id });
}
