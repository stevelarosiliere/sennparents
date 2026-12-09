import { ConvexError, v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { mutation, query, type MutationCtx } from "./_generated/server";
import {
  allGroups,
  findGroup,
  requireAdmin,
  requireGroup,
  requireGroupRole,
} from "./lib/access";
import {
  LINK_SECTIONS,
  SECTION_KEYS,
  SLUG_RE,
  UNSORTED,
  colorProblem,
  vContact,
  vGroup,
  vSection,
  vSpanish,
  vTier,
  type SectionKey,
} from "./lib/groups";
import { queueSpanish } from "./lib/spanish";

/* What the public site gets. Contact emails stay private; the contact form
   routes messages instead. */
const vPublicGroup = v.object({
  slug: vGroup,
  name: v.string(),
  full: v.string(),
  tier: vTier,
  color: v.string(),
  blurb: v.string(),
  who: v.string(),
  joinable: v.boolean(),
  infoNote: v.optional(v.string()),
  parent: v.optional(vGroup),
  sections: v.array(vSection),
  intros: v.record(v.string(), v.string()),
  contacts: v.array(v.object({ role: v.string(), name: v.string() })),
  es: v.optional(vSpanish),
});

function toPublic(g: Doc<"groups">) {
  return {
    slug: g.slug,
    name: g.name,
    full: g.full,
    tier: g.tier,
    color: g.color,
    blurb: g.blurb,
    who: g.who,
    joinable: g.joinable,
    infoNote: g.infoNote,
    parent: g.parent,
    sections: g.sections,
    intros: g.intros ?? {},
    contacts: g.contacts.map(({ role, name }) => ({ role, name })),
    es: g.es,
  };
}

/** Every active group, in homepage order. */
export const list = query({
  args: {},
  returns: v.array(vPublicGroup),
  handler: async (ctx) => (await allGroups(ctx)).map(toPublic),
});

/** One group's public page data, or null if it doesn't exist. */
export const bySlug = query({
  args: { slug: v.string() },
  returns: v.union(v.null(), vPublicGroup),
  handler: async (ctx, { slug }) => {
    const g = await findGroup(ctx, slug);
    return g === null || g.archived ? null : toPublic(g);
  },
});

const vGroupDoc = v.object({
  _id: v.id("groups"),
  _creationTime: v.number(),
  slug: vGroup,
  name: v.string(),
  full: v.string(),
  tier: vTier,
  color: v.string(),
  blurb: v.string(),
  who: v.string(),
  joinable: v.boolean(),
  infoNote: v.optional(v.string()),
  parent: v.optional(vGroup),
  sections: v.array(vSection),
  intros: v.optional(v.record(v.string(), v.string())),
  contacts: v.array(vContact),
  order: v.number(),
  archived: v.boolean(),
  es: v.optional(vSpanish),
  esManual: v.optional(v.boolean()),
});

/** Every group including archived ones. Admin only. */
export const listAll = query({
  args: {},
  returns: v.array(vGroupDoc),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await allGroups(ctx, { archived: true });
  },
});

/** The full row for the dashboard. Editors and up. */
export const get = query({
  args: { slug: v.string() },
  returns: v.union(v.null(), vGroupDoc),
  handler: async (ctx, { slug }) => {
    if ((await findGroup(ctx, slug)) === null) return null;
    await requireGroupRole(ctx, slug, "editor");
    return await findGroup(ctx, slug);
  },
});

/* --- Validation --- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: string, label: string, max: number, required = true) {
  const t = value.trim();
  if (required && !t) throw new ConvexError(`Add ${label}`);
  if (t.length > max) {
    throw new ConvexError(`Keep ${label} under ${max} characters`);
  }
  return t;
}

function cleanSections(sections: SectionKey[]) {
  const out = [...new Set(sections)].filter((s) =>
    (SECTION_KEYS as readonly string[]).includes(s),
  );
  if (out.length === 0) throw new ConvexError("Show at least one section");
  return out;
}

function cleanContacts(contacts: Doc<"groups">["contacts"]) {
  if (contacts.length > 12) throw new ConvexError("Twelve contacts at most");
  return contacts
    .map((c) => ({
      role: text(c.role, "each contact's role", 60),
      name: text(c.name, "each contact's name", 80),
      email: c.email?.trim().toLowerCase() || undefined,
    }))
    .map((c) => {
      if (c.email && !EMAIL_RE.test(c.email)) {
        throw new ConvexError(`${c.email} isn't a valid email`);
      }
      return c;
    });
}

function cleanIntros(intros: Record<string, string>) {
  const out: Record<string, string> = {};
  for (const [k, t] of Object.entries(intros)) {
    if (!LINK_SECTIONS.includes(k as SectionKey)) continue;
    const clean = text(t, "the intro", 2000, false);
    if (clean) out[k] = clean;
  }
  return out;
}

async function checkParent(
  ctx: MutationCtx,
  slug: string,
  parent: string | undefined,
) {
  if (!parent) return undefined;
  if (parent === slug) throw new ConvexError("A group can't be its own parent");
  const p = await requireGroup(ctx, parent);
  if (p.parent) throw new ConvexError("Pick a top-level group as the parent");
  return parent;
}

const settingsFields = {
  name: v.string(),
  full: v.string(),
  tier: vTier,
  color: v.string(),
  joinable: v.boolean(),
  infoNote: v.optional(v.string()),
  parent: v.optional(vGroup),
};

const detailFields = {
  blurb: v.string(),
  who: v.string(),
  sections: v.array(vSection),
  intros: v.record(v.string(), v.string()),
  contacts: v.array(vContact),
};

async function cleanSettings(
  ctx: MutationCtx,
  slug: string,
  s: {
    name: string;
    full: string;
    color: string;
    joinable: boolean;
    infoNote?: string;
    parent?: string;
  },
) {
  const bad = colorProblem(s.color);
  if (bad) throw new ConvexError(bad);
  return {
    name: text(s.name, "a short name", 30),
    full: text(s.full, "the full name", 100),
    color: s.color.toUpperCase(),
    joinable: s.joinable,
    infoNote: s.joinable
      ? undefined
      : text(s.infoNote ?? "", "a note on why parents can't join yet", 200),
    parent: await checkParent(ctx, slug, s.parent),
  };
}

/** Add a group. It shows on the homepage, footer, and join form at once. */
export const create = mutation({
  args: { slug: v.string(), ...settingsFields, ...detailFields },
  returns: v.string(),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const slug = args.slug.trim().toLowerCase();
    if (!SLUG_RE.test(slug) || slug === UNSORTED) {
      throw new ConvexError(
        "The web address needs 2 to 30 lowercase letters, numbers, or dashes, starting with a letter",
      );
    }
    if ((await findGroup(ctx, slug)) !== null) {
      throw new ConvexError("A group already uses that web address");
    }
    const last = await ctx.db.query("groups").withIndex("by_order").order("desc").first();
    const id = await ctx.db.insert("groups", {
      slug,
      tier: args.tier,
      ...(await cleanSettings(ctx, slug, args)),
      blurb: text(args.blurb, "a one-line description", 400),
      who: text(args.who, "who it's for", 300),
      sections: cleanSections(args.sections),
      intros: cleanIntros(args.intros),
      contacts: cleanContacts(args.contacts),
      order: (last?.order ?? 0) + 1,
      archived: false,
    });
    await queueSpanish(ctx, "groups", id);
    return slug;
  },
});

/** Name, color, tier, and signup settings. Admin only. */
export const updateSettings = mutation({
  args: { slug: v.string(), ...settingsFields },
  returns: v.null(),
  handler: async (ctx, { slug, tier, ...rest }) => {
    await requireAdmin(ctx);
    const g = await requireGroup(ctx, slug);
    await ctx.db.patch(g._id, {
      tier,
      ...(await cleanSettings(ctx, slug, rest)),
    });
    await queueSpanish(ctx, "groups", g._id);
    return null;
  },
});

/** Description, page sections, and contacts. Group leads and admins. */
export const updateDetails = mutation({
  args: { slug: v.string(), ...detailFields },
  returns: v.null(),
  handler: async (ctx, { slug, ...d }) => {
    await requireGroupRole(ctx, slug, "lead");
    const g = await requireGroup(ctx, slug);
    await ctx.db.patch(g._id, {
      blurb: text(d.blurb, "a one-line description", 400),
      who: text(d.who, "who it's for", 300),
      sections: cleanSections(d.sections),
      intros: cleanIntros(d.intros),
      contacts: cleanContacts(d.contacts),
    });
    await queueSpanish(ctx, "groups", g._id);
    return null;
  },
});

/** Hide a group everywhere (or bring it back). Its data stays. */
export const setArchived = mutation({
  args: { slug: v.string(), archived: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { slug, archived }) => {
    await requireAdmin(ctx);
    const g = await requireGroup(ctx, slug);
    if (archived) {
      const child = (await allGroups(ctx)).find((c) => c.parent === slug);
      if (child) {
        throw new ConvexError(
          `${child.full} is part of this group. Move or archive it first.`,
        );
      }
    }
    await ctx.db.patch(g._id, { archived });
    return null;
  },
});

/** Swap a group with its neighbor in the homepage order. */
export const move = mutation({
  args: { slug: v.string(), dir: v.union(v.literal(-1), v.literal(1)) },
  returns: v.null(),
  handler: async (ctx, { slug, dir }) => {
    await requireAdmin(ctx);
    const rows = await allGroups(ctx, { archived: true });
    const i = rows.findIndex((g) => g.slug === slug);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= rows.length) return null;
    await ctx.db.patch(rows[i]._id, { order: rows[j].order });
    await ctx.db.patch(rows[j]._id, { order: rows[i].order });
    return null;
  },
});
