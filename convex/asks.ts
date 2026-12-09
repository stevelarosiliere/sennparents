import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireGroupRole } from "./lib/access";
import { vGroup, vSpanish } from "./lib/groups";
import { queueSpanish } from "./lib/spanish";

/* Open asks: "Where you're needed right now". Each belongs to a group;
   that group's editors and leads manage them. An ask with a deadline
   drops off the site the day after. */

const vPublicAsk = v.object({
  id: v.string(),
  group: vGroup,
  title: v.string(),
  ask: v.string(),
  deadline: v.optional(v.string()),
  cta: v.string(),
  url: v.optional(v.string()),
  es: v.optional(vSpanish),
});

/** Open asks that haven't passed their deadline. `today` is YYYY-MM-DD. */
export const listOpen = query({
  args: { today: v.string(), group: v.optional(vGroup) },
  returns: v.array(vPublicAsk),
  handler: async (ctx, { today, group }) => {
    const rows = await ctx.db
      .query("asks")
      .withIndex("by_open", (q) => q.eq("open", true))
      .take(200);
    return rows
      .filter((a) => !a.deadline || a.deadline >= today)
      .filter((a) => !group || a.group === group)
      .map((a) => ({
        id: a._id,
        group: a.group,
        title: a.title,
        ask: a.ask,
        deadline: a.deadline,
        cta: a.cta,
        url: a.url,
        es: a.es,
      }));
  },
});

const fields = {
  title: v.string(),
  ask: v.string(),
  deadline: v.optional(v.string()),
  cta: v.string(),
  url: v.optional(v.string()),
  open: v.boolean(),
};

const vAskDoc = v.object({
  _id: v.id("asks"),
  _creationTime: v.number(),
  group: vGroup,
  ...fields,
  order: v.number(),
  es: v.optional(vSpanish),
  esManual: v.optional(v.boolean()),
});

export const listForGroup = query({
  args: { group: vGroup },
  returns: v.array(vAskDoc),
  handler: async (ctx, { group }) => {
    await requireGroupRole(ctx, group, "editor");
    return await ctx.db
      .query("asks")
      .withIndex("by_group", (q) => q.eq("group", group))
      .take(200);
  },
});

function clean(f: {
  title: string;
  ask: string;
  deadline?: string;
  cta: string;
  url?: string;
  open: boolean;
}) {
  const title = f.title.trim();
  const ask = f.ask.trim();
  const cta = f.cta.trim() || "Sign up";
  if (!title) throw new ConvexError("Give the ask a title");
  if (title.length > 120) throw new ConvexError("Keep the title under 120 characters");
  if (!ask) throw new ConvexError("Say what you need");
  if (ask.length > 500) throw new ConvexError("Keep the ask under 500 characters");
  if (cta.length > 30) throw new ConvexError("Keep the button label short");
  const deadline = f.deadline?.trim() || undefined;
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    throw new ConvexError("Pick a deadline date, or leave it blank for ongoing");
  }
  const url = f.url?.trim() || undefined;
  if (url && !/^(https?:\/\/|mailto:)/i.test(url)) {
    throw new ConvexError("The button link needs to start with https:// or mailto:");
  }
  return { title, ask, cta, deadline, url, open: f.open };
}

export const create = mutation({
  args: { group: vGroup, ...fields },
  returns: v.id("asks"),
  handler: async (ctx, { group, ...f }) => {
    await requireGroupRole(ctx, group, "editor");
    const last = await ctx.db.query("asks").withIndex("by_open").order("desc").first();
    const id = await ctx.db.insert("asks", {
      group,
      ...clean(f),
      order: (last?.order ?? 0) + 1,
    });
    await queueSpanish(ctx, "asks", id);
    return id;
  },
});

export const update = mutation({
  args: { id: v.id("asks"), ...fields },
  returns: v.null(),
  handler: async (ctx, { id, ...f }) => {
    const a = await ctx.db.get(id);
    if (a === null) throw new ConvexError("Ask not found");
    await requireGroupRole(ctx, a.group, "editor");
    await ctx.db.patch(id, clean(f));
    await queueSpanish(ctx, "asks", id);
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("asks") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    const a = await ctx.db.get(id);
    if (a === null) return null;
    await requireGroupRole(ctx, a.group, "editor");
    await ctx.db.delete(id);
    return null;
  },
});
