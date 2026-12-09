import { ConvexError } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import type { GroupRole, GroupSlug } from "./groups";

/** The caller's users row, or null if signed out / no row yet. */
export async function getCaller(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (identity === null) return null;
  return await ctx.db
    .query("users")
    .withIndex("by_externalId", (q) => q.eq("externalId", identity.subject))
    .unique();
}

/** Throw unless the caller is a signed-in, approved account. */
export async function requireApproved(ctx: QueryCtx) {
  const caller = await getCaller(ctx);
  if (caller === null) throw new ConvexError("Not signed in");
  if (caller.role !== "staff" && caller.role !== "admin") {
    throw new ConvexError("Account not approved");
  }
  return caller;
}

/** Throw unless the caller is a site admin. Returns the admin's row. */
export async function requireAdmin(ctx: QueryCtx) {
  const caller = await requireApproved(ctx);
  if (caller.role !== "admin") throw new ConvexError("Admin only");
  return caller;
}

export async function findGroup(ctx: QueryCtx, slug: GroupSlug) {
  return await ctx.db
    .query("groups")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
}

/** The group row for a slug. Throws if there's no such group. */
export async function requireGroup(
  ctx: QueryCtx,
  slug: GroupSlug,
  { allowArchived = true }: { allowArchived?: boolean } = {},
) {
  const g = await findGroup(ctx, slug);
  if (g === null || (!allowArchived && g.archived)) {
    throw new ConvexError("That group doesn't exist");
  }
  return g;
}

/** Every group, in display order. */
export async function allGroups(ctx: QueryCtx, { archived = false } = {}) {
  const rows = await ctx.db.query("groups").withIndex("by_order").take(200);
  return archived ? rows : rows.filter((g) => !g.archived);
}

/** A user's role in one group, or null. Admins aren't special-cased here. */
export async function roleInGroup(
  ctx: QueryCtx,
  userId: Doc<"users">["_id"],
  group: GroupSlug,
): Promise<GroupRole | null> {
  const row = await ctx.db
    .query("groupRoles")
    .withIndex("by_user_group", (q) => q.eq("userId", userId).eq("group", group))
    .unique();
  return row?.role ?? null;
}

/**
 * Throw unless the caller can act for this group. Editors can post
 * content; leads can also email the list, approve submitted events, and
 * manage volunteers. Site admins pass every check.
 */
export async function requireGroupRole(
  ctx: QueryCtx,
  group: GroupSlug,
  min: GroupRole,
) {
  const caller = await requireApproved(ctx);
  await requireGroup(ctx, group);
  if (caller.role === "admin") return caller;
  const role = await roleInGroup(ctx, caller._id, group);
  if (role === null || (min === "lead" && role !== "lead")) {
    throw new ConvexError(
      min === "lead" ? "Group leads only" : "You don't have access to this group",
    );
  }
  return caller;
}

/** Email addresses of a group's leads, falling back to site admins. */
export async function leadEmails(ctx: QueryCtx, group: GroupSlug | null) {
  const emails = new Set<string>();
  if (group !== null) {
    const rows = await ctx.db
      .query("groupRoles")
      .withIndex("by_group", (q) => q.eq("group", group))
      .collect();
    for (const r of rows) {
      if (r.role !== "lead") continue;
      const u = await ctx.db.get(r.userId);
      if (u?.email) emails.add(u.email);
    }
  }
  if (emails.size === 0) {
    const admins = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .collect();
    for (const a of admins) if (a.email) emails.add(a.email);
  }
  return [...emails];
}
