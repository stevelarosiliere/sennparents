import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireGroup, requireGroupRole } from "./lib/access";
import { vGroup } from "./lib/groups";
import { contactMessage } from "./lib/notify";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PER_EMAIL_PER_DAY = 5;

/**
 * The contact form on a group page. Goes to the group's leads (or the site
 * admins if it has none) and the shared inbox, and is kept on the group's
 * dashboard. `website` is a honeypot.
 */
export const send = mutation({
  args: {
    group: vGroup,
    name: v.string(),
    email: v.string(),
    message: v.string(),
    website: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { website, ...m }) => {
    if (website && website.trim()) return null;
    await requireGroup(ctx, m.group, { allowArchived: false });
    const name = m.name.trim();
    const email = m.email.trim().toLowerCase();
    const message = m.message.trim();
    if (!name || name.length > 120) throw new ConvexError("Enter your name");
    if (!EMAIL_RE.test(email)) throw new ConvexError("Enter a valid email");
    if (!message) throw new ConvexError("Write a message");
    if (message.length > 5000) throw new ConvexError("Keep it under 5,000 characters");

    const dayAgo = Date.now() - 86_400_000;
    const recent = await ctx.db
      .query("contactMessages")
      .withIndex("by_email", (q) => q.eq("email", email))
      .order("desc")
      .take(PER_EMAIL_PER_DAY);
    if (recent.filter((r) => r._creationTime > dayAgo).length >= PER_EMAIL_PER_DAY) {
      throw new ConvexError("You've sent several messages today. Try again tomorrow.");
    }

    await ctx.db.insert("contactMessages", {
      group: m.group,
      name,
      email,
      message,
      handled: false,
    });
    await contactMessage(ctx, { group: m.group, name, email, message });
    return null;
  },
});

/** Messages sent to a group, newest first. Leads and admins. */
export const listForGroup = query({
  args: { group: vGroup },
  returns: v.array(
    v.object({
      _id: v.id("contactMessages"),
      _creationTime: v.number(),
      name: v.string(),
      email: v.string(),
      message: v.string(),
      handled: v.boolean(),
    }),
  ),
  handler: async (ctx, { group }) => {
    await requireGroupRole(ctx, group, "lead");
    const rows = await ctx.db
      .query("contactMessages")
      .withIndex("by_group", (q) => q.eq("group", group))
      .order("desc")
      .take(100);
    return rows.map(({ _id, _creationTime, name, email, message, handled }) => ({
      _id,
      _creationTime,
      name,
      email,
      message,
      handled,
    }));
  },
});

export const setHandled = mutation({
  args: { id: v.id("contactMessages"), handled: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, handled }) => {
    const m = await ctx.db.get(id);
    if (m === null) return null;
    await requireGroupRole(ctx, m.group, "lead");
    await ctx.db.patch(id, { handled });
    return null;
  },
});
