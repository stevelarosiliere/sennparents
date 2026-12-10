import { ConvexError, v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import {
  allGroups,
  getCaller,
  requireAdmin,
  requireApproved,
  requireGroup,
  requireGroupRole,
  roleInGroup,
} from "./lib/access";
import {
  UNSORTED,
  vGroup,
  vPlace,
  vSlot,
  vSpanish,
  vTag,
} from "./lib/groups";
import { queueSpanish, translationReady } from "./lib/spanish";
import { eventReceived, eventReviewed, eventSubmitted } from "./lib/notify";
import { vEventStatus } from "./schema";

/* The shape the homepage and group pages render (SennEvent). */
const vPublicEvent = v.object({
  id: v.string(),
  groups: v.array(vGroup),
  title: v.string(),
  date: v.string(),
  time: v.string(),
  ends: v.optional(v.string()),
  tags: v.array(vTag),
  place: vPlace,
  body: v.string(),
  rsvp: v.boolean(),
  slots: v.optional(v.array(vSlot)),
  es: v.optional(vSpanish),
});

function toPublic(e: Doc<"events">) {
  return {
    id: e._id,
    groups: [e.group, ...e.cohosts.filter((g) => g !== e.group)],
    title: e.title,
    date: e.date,
    time: e.time,
    ends: e.ends,
    tags: e.tags,
    place: e.place,
    body: e.body,
    rsvp: e.rsvp,
    slots: e.slots,
    es: e.es,
  };
}

/** Published events on or after `from` (YYYY-MM-DD), soonest first. */
export const listUpcoming = query({
  args: { from: v.string() },
  returns: v.array(vPublicEvent),
  handler: async (ctx, { from }) => {
    const rows = await ctx.db
      .query("events")
      .withIndex("by_status_date", (q) =>
        q.eq("status", "published").gte("date", from),
      )
      .take(400);
    return rows.map(toPublic);
  },
});

const vSubmitter = v.object({
  name: v.string(),
  email: v.string(),
  phone: v.optional(v.string()),
  note: v.optional(v.string()),
  lang: v.union(v.literal("en"), v.literal("es")),
});

const vEventDoc = v.object({
  _id: v.id("events"),
  _creationTime: v.number(),
  group: vGroup,
  cohosts: v.array(vGroup),
  title: v.string(),
  date: v.string(),
  time: v.string(),
  ends: v.optional(v.string()),
  tags: v.array(vTag),
  place: vPlace,
  body: v.string(),
  rsvp: v.boolean(),
  slots: v.optional(v.array(vSlot)),
  status: vEventStatus,
  createdBy: v.optional(v.id("users")),
  submitter: v.optional(vSubmitter),
  reviewedBy: v.optional(v.id("users")),
  rejectNote: v.optional(v.string()),
  es: v.optional(vSpanish),
  esManual: v.optional(v.boolean()),
});

/** Every event a group owns, drafts and past ones included, newest first. */
export const listForGroup = query({
  args: { group: vGroup },
  returns: v.array(vEventDoc),
  handler: async (ctx, { group }) => {
    await requireGroupRole(ctx, group, "editor");
    return await ctx.db
      .query("events")
      .withIndex("by_group_date", (q) => q.eq("group", group))
      .order("desc")
      .take(200);
  },
});

/** Parent submissions with no group picked. Site admins sort these. */
export const listUnsorted = query({
  args: {},
  returns: v.array(vEventDoc),
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db
      .query("events")
      .withIndex("by_group_status", (q) =>
        q.eq("group", UNSORTED).eq("status", "pending"),
      )
      .take(100);
  },
});

/** Submissions waiting on the caller, per group, for dashboard badges. */
export const pendingCounts = query({
  args: {},
  returns: v.array(v.object({ group: vGroup, count: v.number() })),
  handler: async (ctx) => {
    const caller = await requireApproved(ctx);
    const groups =
      caller.role === "admin"
        ? [UNSORTED, ...(await allGroups(ctx)).map((g) => g.slug)]
        : (
            await ctx.db
              .query("groupRoles")
              .withIndex("by_user", (q) => q.eq("userId", caller._id))
              .collect()
          )
            .filter((r) => r.role === "lead")
            .map((r) => r.group);
    const out = [];
    for (const group of groups) {
      const rows = await ctx.db
        .query("events")
        .withIndex("by_group_status", (q) =>
          q.eq("group", group).eq("status", "pending"),
        )
        .take(100);
      if (rows.length) out.push({ group, count: rows.length });
    }
    return out;
  },
});

function check(fields: { title: string; date: string; time: string }) {
  if (!fields.title.trim()) throw new ConvexError("Give the event a title");
  if (fields.title.length > 140) throw new ConvexError("Keep the title under 140 characters");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date)) throw new ConvexError("Pick a date");
  if (!fields.time.trim()) throw new ConvexError("Pick a start time");
}

const eventFields = {
  cohosts: v.array(vGroup),
  title: v.string(),
  date: v.string(),
  time: v.string(),
  ends: v.optional(v.string()),
  tags: v.array(vTag),
  place: vPlace,
  body: v.string(),
  rsvp: v.boolean(),
};

const vStaffStatus = v.union(v.literal("draft"), v.literal("published"));

async function cleanCohosts(
  ctx: Parameters<typeof requireGroup>[0],
  isAdmin: boolean,
  group: string,
  cohosts: string[],
) {
  // Only site admins can list other groups as cohosts.
  if (!isAdmin) return null;
  const out = [];
  for (const c of new Set(cohosts)) {
    if (c === group) continue;
    await requireGroup(ctx, c);
    out.push(c);
  }
  return out;
}

export const create = mutation({
  args: { group: vGroup, status: vStaffStatus, ...eventFields },
  returns: v.id("events"),
  handler: async (ctx, args) => {
    const caller = await requireGroupRole(ctx, args.group, "editor");
    check(args);
    const id = await ctx.db.insert("events", {
      ...args,
      cohosts:
        (await cleanCohosts(ctx, caller.role === "admin", args.group, args.cohosts)) ?? [],
      createdBy: caller._id,
    });
    await queueSpanish(ctx, "events", id);
    return id;
  },
});

export const update = mutation({
  args: { id: v.id("events"), status: vStaffStatus, ...eventFields },
  returns: v.null(),
  handler: async (ctx, { id, status, ...fields }) => {
    const existing = await ctx.db.get(id);
    if (existing === null) throw new ConvexError("Event not found");
    const caller = await requireGroupRole(ctx, existing.group, "editor");
    check(fields);
    // Saving a submission keeps it in the queue. Approving is its own step.
    const keep = existing.status === "pending" || existing.status === "rejected";
    await ctx.db.patch(id, {
      ...fields,
      status: keep ? existing.status : status,
      cohosts:
        (await cleanCohosts(ctx, caller.role === "admin", existing.group, fields.cohosts)) ??
        existing.cohosts,
    });
    await queueSpanish(ctx, "events", id);
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("events") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    const existing = await ctx.db.get(id);
    if (existing === null) return null;
    if (existing.group === UNSORTED) await requireAdmin(ctx);
    else await requireGroupRole(ctx, existing.group, "editor");
    // Deleted school-calendar events stay deleted: the import skips them.
    if (existing.source) await ctx.db.insert("importSkips", { uid: existing.source.uid });
    await ctx.db.delete(id);
    return null;
  },
});

/* --- Parent submissions --- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PER_EMAIL_PER_DAY = 3;
const MAX_WAITING = 200;

/**
 * Any parent can send an event. It waits in the group's queue until a lead
 * approves it. `website` is a honeypot: people never see it, bots fill it.
 */
export const submit = mutation({
  args: {
    group: vGroup, // a slug, or "_unsorted" for "Not sure"
    title: v.string(),
    date: v.string(),
    time: v.string(),
    ends: v.optional(v.string()),
    tags: v.array(vTag),
    place: vPlace,
    body: v.string(),
    submitter: vSubmitter,
    website: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { website, submitter, ...args }) => {
    // Pretend it worked so bots don't learn anything
    if (website && website.trim()) return null;

    if (args.group !== UNSORTED) {
      await requireGroup(ctx, args.group, { allowArchived: false });
    }
    check(args);
    const chicagoToday = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Chicago",
    }).format(new Date());
    if (args.date < chicagoToday) {
      throw new ConvexError("That date has already passed");
    }
    if (!args.body.trim()) throw new ConvexError("Tell parents what the event is");
    if (args.body.length > 4000) throw new ConvexError("Keep the details under 4,000 characters");
    if (args.place.kind === "offsite" && !args.place.address?.trim()) {
      throw new ConvexError("Add the street address");
    }
    if (args.place.kind === "virtual" && !args.place.virtual?.trim()) {
      throw new ConvexError("Add the meeting link");
    }

    const email = submitter.email.trim().toLowerCase();
    const name = submitter.name.trim();
    if (!name || name.length > 120) throw new ConvexError("Enter your name");
    if (!EMAIL_RE.test(email) || email.length > 254) {
      throw new ConvexError("Enter a valid email");
    }

    const dayAgo = Date.now() - 86_400_000;
    const recent = await ctx.db
      .query("events")
      .withIndex("by_submitter", (q) => q.eq("submitter.email", email))
      .order("desc")
      .take(PER_EMAIL_PER_DAY);
    if (recent.filter((e) => e._creationTime > dayAgo).length >= PER_EMAIL_PER_DAY) {
      throw new ConvexError(
        "You've sent several events today. Try again tomorrow, or email sennparents@gmail.com.",
      );
    }
    const waiting = await ctx.db
      .query("events")
      .withIndex("by_status_date", (q) => q.eq("status", "pending"))
      .take(MAX_WAITING);
    if (waiting.length >= MAX_WAITING) {
      throw new ConvexError(
        "The review queue is full right now. Email sennparents@gmail.com instead.",
      );
    }

    const id = await ctx.db.insert("events", {
      ...args,
      title: args.title.trim(),
      body: args.body.trim(),
      cohosts: [],
      rsvp: false,
      status: "pending",
      submitter: {
        name,
        email,
        phone: submitter.phone?.trim().slice(0, 40) || undefined,
        note: submitter.note?.trim().slice(0, 1000) || undefined,
        lang: submitter.lang,
      },
    });

    if (submitter.lang === "es" && translationReady()) {
      await ctx.scheduler.runAfter(0, internal.translate.eventFromSpanish, { id });
    } else {
      await queueSpanish(ctx, "events", id);
    }
    const doc = (await ctx.db.get(id))!;
    await eventSubmitted(ctx, doc);
    await eventReceived(ctx, doc);
    return null;
  },
});

/** Put a submission on the calendar. Group leads and site admins. */
export const approve = mutation({
  args: { id: v.id("events"), group: v.optional(vGroup) },
  returns: v.null(),
  handler: async (ctx, { id, group }) => {
    const e = await ctx.db.get(id);
    if (e === null) throw new ConvexError("Event not found");
    let owner = e.group;
    let caller;
    if (e.group === UNSORTED) {
      caller = await requireAdmin(ctx);
      if (!group || group === UNSORTED) {
        throw new ConvexError("Pick which group this event belongs to");
      }
      await requireGroup(ctx, group, { allowArchived: false });
      owner = group;
    } else {
      caller = await requireGroupRole(ctx, e.group, "lead");
    }
    if (e.status !== "pending" && e.status !== "rejected") {
      throw new ConvexError("This event isn't waiting for approval");
    }
    await ctx.db.patch(id, {
      group: owner,
      status: "published",
      reviewedBy: caller._id,
      rejectNote: undefined,
    });
    await eventReviewed(ctx, (await ctx.db.get(id))!, true);
    return null;
  },
});

/** Turn a submission down, with an optional note for the parent. */
export const reject = mutation({
  args: { id: v.id("events"), note: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, { id, note }) => {
    const e = await ctx.db.get(id);
    if (e === null) throw new ConvexError("Event not found");
    const caller =
      e.group === UNSORTED
        ? await requireAdmin(ctx)
        : await requireGroupRole(ctx, e.group, "lead");
    if (e.status !== "pending") {
      throw new ConvexError("This event isn't waiting for approval");
    }
    await ctx.db.patch(id, {
      status: "rejected",
      reviewedBy: caller._id,
      rejectNote: note?.trim().slice(0, 1000) || undefined,
    });
    await eventReviewed(ctx, (await ctx.db.get(id))!, false);
    return null;
  },
});

/** Whether the caller can approve submissions for a group. */
export const canReview = query({
  args: { group: vGroup },
  returns: v.boolean(),
  handler: async (ctx, { group }) => {
    const caller = await getCaller(ctx);
    if (caller === null) return false;
    if (caller.role === "admin") return true;
    if (caller.role !== "staff") return false;
    return (await roleInGroup(ctx, caller._id, group)) === "lead";
  },
});
