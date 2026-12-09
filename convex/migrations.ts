import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

/* One-time data changes. Each is safe to run more than once.

   eventStatus (Dec 2026): events moved from `published: boolean` to
   `status`. To run on a deployment that has old events:
     1. In convex/schema.ts, temporarily make events.status optional and
        add `published: v.optional(v.boolean())`. Push.
     2. npx convex run migrations:eventStatus [--prod]
     3. Restore the schema and push again. */
export const eventStatus = internalMutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    let changed = 0;
    for (const e of await ctx.db.query("events").collect()) {
      const old = e as unknown as { published?: boolean; status?: string };
      if (old.status !== undefined && old.published === undefined) continue;
      await ctx.db.patch(e._id, {
        status: old.status ?? (old.published ? "published" : "draft"),
        published: undefined,
      } as never);
      changed++;
    }
    return `Updated ${changed} events.`;
  },
});
