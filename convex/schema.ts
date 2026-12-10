import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import {
  vContact,
  vGroup,
  vGroupRole,
  vLanguage,
  vPlace,
  vSection,
  vSlot,
  vSpanish,
  vTag,
  vTier,
} from "./lib/groups";

/* Rows with parent-facing text carry `es` (Spanish, keyed by field) and
   `esManual` (true once someone corrects the Spanish by hand, which stops
   machine translation from overwriting it). */
const spanish = {
  es: v.optional(vSpanish),
  esManual: v.optional(v.boolean()),
};

export const vEventStatus = v.union(
  v.literal("draft"),
  v.literal("pending"),
  v.literal("published"),
  v.literal("rejected"),
);

export default defineSchema({
  users: defineTable({
    // Clerk user ID (the JWT subject)
    externalId: v.string(),
    email: v.optional(v.string()),
    // Full name from Clerk, kept in sync on sign-in. Not shown anywhere;
    // the site shows firstName plus the lastName initial instead.
    name: v.optional(v.string()),
    // Entered by the user (or copied from Clerk on first sign-in). Last
    // name is optional.
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    // "admin" is a site admin with access to every group. "staff" is any
    // approved account; what they can touch comes from groupRoles.
    role: v.union(
      v.literal("pending"),
      v.literal("staff"),
      v.literal("admin"),
      v.literal("denied"),
    ),
    // Group this person asked to help with, waiting on a lead or admin
    requestedGroup: v.optional(vGroup),
  })
    .index("by_externalId", ["externalId"])
    .index("by_role", ["role"])
    .index("by_requestedGroup", ["requestedGroup"]),

  groups: defineTable({
    slug: vGroup,
    name: v.string(), // short: "PAC"
    full: v.string(), // "Parent Advisory Council"
    tier: vTier,
    color: v.string(), // #rrggbb, dark enough for white text
    blurb: v.string(),
    who: v.string(),
    // Parents can sign up for the list. If false, infoNote explains why.
    joinable: v.boolean(),
    infoNote: v.optional(v.string()),
    parent: v.optional(vGroup),
    sections: v.array(vSection),
    // Intro paragraph per link section (minutes, grants, kyr...)
    intros: v.optional(v.record(v.string(), v.string())),
    contacts: v.array(vContact),
    order: v.number(),
    archived: v.boolean(),
    ...spanish,
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  // Documents and links on a group page section (minutes, bylaws, ...).
  groupLinks: defineTable({
    group: vGroup,
    section: vSection,
    label: v.string(),
    url: v.optional(v.string()),
    note: v.optional(v.string()),
    heading: v.optional(v.string()), // e.g. the school year for minutes
    order: v.number(),
    ...spanish,
  }).index("by_group", ["group", "order"]),

  // Leads run a group and approve its volunteers. Editors post content.
  groupRoles: defineTable({
    userId: v.id("users"),
    group: vGroup,
    role: vGroupRole,
  })
    .index("by_user", ["userId"])
    .index("by_group", ["group"])
    .index("by_user_group", ["userId", "group"]),

  events: defineTable({
    // Owning group decides who can edit. Cohosts only change where it shows.
    group: vGroup,
    cohosts: v.array(vGroup),
    title: v.string(),
    date: v.string(), // YYYY-MM-DD
    time: v.string(), // "7:00 PM"
    ends: v.optional(v.string()),
    tags: v.array(vTag),
    place: vPlace,
    body: v.string(),
    rsvp: v.boolean(),
    slots: v.optional(v.array(vSlot)),
    // draft and published come from the dashboard; pending and rejected
    // are parent submissions waiting on, or turned down by, a lead.
    status: vEventStatus,
    // Set by the staff member who posted it. Public submissions have
    // `submitter` instead.
    createdBy: v.optional(v.id("users")),
    submitter: v.optional(
      v.object({
        name: v.string(),
        email: v.string(),
        phone: v.optional(v.string()),
        note: v.optional(v.string()),
        lang: v.union(v.literal("en"), v.literal("es")),
      }),
    ),
    reviewedBy: v.optional(v.id("users")),
    rejectNote: v.optional(v.string()),
    // Imported from the Senn High School calendar (convex/schoolCalendar.ts).
    // `sig` is what the import last wrote, so lead edits can be detected.
    source: v.optional(
      v.object({
        kind: v.literal("sennhs"),
        uid: v.string(),
        url: v.string(),
        sig: v.string(),
      }),
    ),
    ...spanish,
  })
    .index("by_status_date", ["status", "date"])
    .index("by_source_uid", ["source.uid"])
    .index("by_group_date", ["group", "date"])
    .index("by_group_status", ["group", "status"])
    .index("by_submitter", ["submitter.email"]),

  // School-calendar events a lead deleted, so the hourly import doesn't
  // bring them back.
  importSkips: defineTable({ uid: v.string() }).index("by_uid", ["uid"]),

  announcements: defineTable({
    group: vGroup,
    title: v.string(),
    body: v.string(),
    date: v.string(), // YYYY-MM-DD
    published: v.boolean(),
    createdBy: v.id("users"),
    ...spanish,
  })
    .index("by_published_date", ["published", "date"])
    .index("by_group_published_date", ["group", "published", "date"])
    .index("by_group_date", ["group", "date"]),

  // "Where you're needed right now" on the homepage and group pages.
  asks: defineTable({
    group: vGroup,
    title: v.string(),
    ask: v.string(),
    deadline: v.optional(v.string()), // YYYY-MM-DD; none means ongoing
    cta: v.string(), // button label
    url: v.optional(v.string()), // where the button goes
    open: v.boolean(),
    order: v.number(),
    ...spanish,
  })
    .index("by_open", ["open", "order"])
    .index("by_group", ["group", "order"]),

  // The "Who showed up for Senn" donor wall.
  donors: defineTable({
    group: vGroup, // the group they gave to; sets the accent color
    name: v.string(),
    gave: v.string(),
    schoolYear: v.string(), // "2026-27"
    visible: v.boolean(),
    order: v.number(),
    ...spanish,
  })
    .index("by_visible", ["visible", "order"])
    .index("by_group", ["group", "order"]),

  // Messages from a group page's contact form. Emailed to the group's
  // leads and kept here so nothing is lost if email isn't set up.
  contactMessages: defineTable({
    group: vGroup,
    name: v.string(),
    email: v.string(),
    message: v.string(),
    handled: v.boolean(),
  })
    .index("by_group", ["group"])
    .index("by_email", ["email"]),

  // Parents on the mailing lists. No account; the token is their key to
  // the preferences page and one-click unsubscribe.
  subscribers: defineTable({
    email: v.string(), // lowercased
    name: v.string(),
    grade: v.optional(v.string()),
    language: vLanguage,
    token: v.string(),
    status: v.union(v.literal("active"), v.literal("unsubscribed")),
  })
    .index("by_email", ["email"])
    .index("by_token", ["token"]),

  subscriptions: defineTable({
    subscriberId: v.id("subscribers"),
    group: vGroup,
  })
    .index("by_group", ["group"])
    .index("by_subscriber", ["subscriberId"])
    .index("by_subscriber_group", ["subscriberId", "group"]),

  emailSends: defineTable({
    group: vGroup,
    subject: v.string(),
    body: v.string(),
    audience: v.union(v.literal("all"), v.literal("en"), v.literal("es")),
    sentBy: v.id("users"),
    queued: v.number(),
    done: v.boolean(),
  }).index("by_group", ["group"]),
});
