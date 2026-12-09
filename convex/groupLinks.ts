import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireGroupRole } from "./lib/access";
import { LINK_SECTIONS, vGroup, vSection, vSpanish } from "./lib/groups";
import { queueSpanish } from "./lib/spanish";

/* Documents and links on a group page: minutes, bylaws, grants,
   subcommittees, Know Your Rights, resources. */

const vLink = v.object({
  _id: v.id("groupLinks"),
  _creationTime: v.number(),
  group: vGroup,
  section: vSection,
  label: v.string(),
  url: v.optional(v.string()),
  note: v.optional(v.string()),
  heading: v.optional(v.string()),
  order: v.number(),
  es: v.optional(vSpanish),
  esManual: v.optional(v.boolean()),
});

/** A group's links, all sections, in order. Public. */
export const listForGroup = query({
  args: { group: vGroup },
  returns: v.array(vLink),
  handler: async (ctx, { group }) =>
    await ctx.db
      .query("groupLinks")
      .withIndex("by_group", (q) => q.eq("group", group))
      .take(500),
});

function clean(f: {
  label: string;
  url?: string;
  note?: string;
  heading?: string;
}) {
  const label = f.label.trim();
  if (!label) throw new ConvexError("Give the link a title");
  if (label.length > 200) throw new ConvexError("Keep the title under 200 characters");
  const url = f.url?.trim() || undefined;
  if (url && !/^(https?:\/\/|mailto:|tel:)/i.test(url)) {
    throw new ConvexError("Links need to start with https://");
  }
  return {
    label,
    url,
    note: f.note?.trim().slice(0, 200) || undefined,
    heading: f.heading?.trim().slice(0, 60) || undefined,
  };
}

const fields = {
  label: v.string(),
  url: v.optional(v.string()),
  note: v.optional(v.string()),
  heading: v.optional(v.string()),
};

export const create = mutation({
  args: { group: vGroup, section: vSection, ...fields },
  returns: v.id("groupLinks"),
  handler: async (ctx, { group, section, ...f }) => {
    await requireGroupRole(ctx, group, "editor");
    if (!LINK_SECTIONS.includes(section)) {
      throw new ConvexError("That section doesn't take links");
    }
    const last = await ctx.db
      .query("groupLinks")
      .withIndex("by_group", (q) => q.eq("group", group))
      .order("desc")
      .first();
    const id = await ctx.db.insert("groupLinks", {
      group,
      section,
      ...clean(f),
      order: (last?.order ?? 0) + 1,
    });
    await queueSpanish(ctx, "groupLinks", id);
    return id;
  },
});

export const update = mutation({
  args: { id: v.id("groupLinks"), ...fields },
  returns: v.null(),
  handler: async (ctx, { id, ...f }) => {
    const link = await ctx.db.get(id);
    if (link === null) throw new ConvexError("Link not found");
    await requireGroupRole(ctx, link.group, "editor");
    await ctx.db.patch(id, clean(f));
    await queueSpanish(ctx, "groupLinks", id);
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("groupLinks") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    const link = await ctx.db.get(id);
    if (link === null) return null;
    await requireGroupRole(ctx, link.group, "editor");
    await ctx.db.delete(id);
    return null;
  },
});

/** Swap a link with its neighbor in the same section. */
export const move = mutation({
  args: { id: v.id("groupLinks"), dir: v.union(v.literal(-1), v.literal(1)) },
  returns: v.null(),
  handler: async (ctx, { id, dir }) => {
    const link = await ctx.db.get(id);
    if (link === null) return null;
    await requireGroupRole(ctx, link.group, "editor");
    const rows = (
      await ctx.db
        .query("groupLinks")
        .withIndex("by_group", (q) => q.eq("group", link.group))
        .take(500)
    ).filter((l) => l.section === link.section);
    const i = rows.findIndex((l) => l._id === id);
    const j = i + dir;
    if (j < 0 || j >= rows.length) return null;
    await ctx.db.patch(rows[i]._id, { order: rows[j].order });
    await ctx.db.patch(rows[j]._id, { order: rows[i].order });
    return null;
  },
});
