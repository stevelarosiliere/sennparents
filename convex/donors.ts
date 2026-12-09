import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireGroupRole } from "./lib/access";
import { vGroup, vSpanish } from "./lib/groups";
import { queueSpanish } from "./lib/spanish";

/* The donor wall. Each thank-you belongs to the group the gift went to,
   so that group's editors and leads can add their own donors. */

const vPublicDonor = v.object({
  id: v.string(),
  group: vGroup,
  name: v.string(),
  gave: v.string(),
  schoolYear: v.string(),
  es: v.optional(vSpanish),
});

/** Donors on the wall, in order. */
export const listVisible = query({
  args: {},
  returns: v.array(vPublicDonor),
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("donors")
      .withIndex("by_visible", (q) => q.eq("visible", true))
      .take(200);
    return rows.map((d) => ({
      id: d._id,
      group: d.group,
      name: d.name,
      gave: d.gave,
      schoolYear: d.schoolYear,
      es: d.es,
    }));
  },
});

const fields = {
  name: v.string(),
  gave: v.string(),
  schoolYear: v.string(),
  visible: v.boolean(),
};

export const listForGroup = query({
  args: { group: vGroup },
  returns: v.array(
    v.object({
      _id: v.id("donors"),
      _creationTime: v.number(),
      group: vGroup,
      ...fields,
      order: v.number(),
      es: v.optional(vSpanish),
      esManual: v.optional(v.boolean()),
    }),
  ),
  handler: async (ctx, { group }) => {
    await requireGroupRole(ctx, group, "editor");
    return await ctx.db
      .query("donors")
      .withIndex("by_group", (q) => q.eq("group", group))
      .take(200);
  },
});

function clean(f: { name: string; gave: string; schoolYear: string; visible: boolean }) {
  const name = f.name.trim();
  const gave = f.gave.trim();
  const schoolYear = f.schoolYear.trim();
  if (!name) throw new ConvexError("Add the donor's name");
  if (name.length > 80) throw new ConvexError("Keep the name under 80 characters");
  if (!gave) throw new ConvexError("Say what they gave");
  if (gave.length > 200) throw new ConvexError("Keep it under 200 characters");
  if (!/^\d{4}-\d{2}$/.test(schoolYear)) {
    throw new ConvexError("School year looks like 2026-27");
  }
  return { name, gave, schoolYear, visible: f.visible };
}

export const create = mutation({
  args: { group: vGroup, ...fields },
  returns: v.id("donors"),
  handler: async (ctx, { group, ...f }) => {
    await requireGroupRole(ctx, group, "editor");
    const last = await ctx.db.query("donors").withIndex("by_visible").order("desc").first();
    const id = await ctx.db.insert("donors", {
      group,
      ...clean(f),
      order: (last?.order ?? 0) + 1,
    });
    await queueSpanish(ctx, "donors", id);
    return id;
  },
});

export const update = mutation({
  args: { id: v.id("donors"), ...fields },
  returns: v.null(),
  handler: async (ctx, { id, ...f }) => {
    const d = await ctx.db.get(id);
    if (d === null) throw new ConvexError("Donor not found");
    await requireGroupRole(ctx, d.group, "editor");
    await ctx.db.patch(id, clean(f));
    await queueSpanish(ctx, "donors", id);
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("donors") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    const d = await ctx.db.get(id);
    if (d === null) return null;
    await requireGroupRole(ctx, d.group, "editor");
    await ctx.db.delete(id);
    return null;
  },
});
