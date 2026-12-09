import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { findGroup } from "./lib/access";
import { GROUP_SEED } from "./lib/groupSeed";
import {
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_ASKS,
  SAMPLE_DONORS,
  SAMPLE_EVENTS,
  SAMPLE_INTROS,
  SAMPLE_LINKS,
} from "./lib/sampleData";
import { PAC_MEETINGS } from "../lib/pac-meetings";

type Tag = "meeting" | "volunteer" | "fundraiser" | "social" | "training";

function shift(iso: string, days: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Add the seven launch groups to an empty or partial `groups` table. Safe
 * on prod: skips any slug that already exists, so it never undoes an edit
 * made in the dashboard.
 * Run with: npx convex run seed:groups [--prod]
 */
export const groups = internalMutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    let added = 0;
    for (const [i, g] of GROUP_SEED.entries()) {
      if ((await findGroup(ctx, g.slug)) !== null) continue;
      await ctx.db.insert("groups", {
        ...g,
        intros: {},
        order: i + 1,
        archived: false,
        esManual: false,
      });
      added++;
    }
    return `Added ${added} groups.`;
  },
});

/**
 * Fill an empty dev deployment with the mockup's sample events,
 * announcements, asks, donors, and group page links, moved forward so the
 * first event is a week out. Run seed:groups first.
 * Run with: npx convex run seed:sampleContent
 * Never run this against prod: none of it is real.
 */
export const sampleContent = internalMutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    if ((await ctx.db.query("groups").first()) === null) {
      return "Run seed:groups first.";
    }
    // Each kind of content is only seeded into an empty table
    const empty = async (
      t: "events" | "announcements" | "asks" | "donors" | "groupLinks",
    ) => (await ctx.db.query(t).first()) === null;
    const seedEvents = await empty("events");
    const seedNews = await empty("announcements");
    const seedAsks = await empty("asks");
    const seedDonors = await empty("donors");
    const seedLinks = await empty("groupLinks");
    const admin = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .first();
    if (admin === null) return "Create an admin account first.";

    const today = new Date().toISOString().slice(0, 10);
    const first = SAMPLE_EVENTS.map((e) => e.date).sort()[0];
    const offset = Math.round(
      (Date.parse(shift(today, 7)) - Date.parse(first)) / 86_400_000,
    );

    for (const e of seedEvents ? SAMPLE_EVENTS : []) {
      const [group, ...cohosts] = e.groups;
      await ctx.db.insert("events", {
        group,
        cohosts,
        title: e.title,
        date: shift(e.date, offset),
        time: e.time,
        ends: e.ends,
        tags: e.tags as Tag[],
        place: e.place,
        body: e.body,
        rsvp: e.rsvp,
        slots: e.slots,
        status: "published",
        createdBy: admin._id,
      });
    }
    for (const a of seedNews ? SAMPLE_ANNOUNCEMENTS : []) {
      await ctx.db.insert("announcements", {
        group: a.group,
        title: a.title,
        body: a.body,
        date: shift(a.date, offset - 14),
        published: true,
        createdBy: admin._id,
      });
    }
    for (const [i, a] of (seedAsks ? SAMPLE_ASKS : []).entries()) {
      await ctx.db.insert("asks", {
        ...a,
        deadline: a.deadline ? shift(a.deadline, offset) : undefined,
        open: true,
        order: i + 1,
      });
    }
    for (const [i, d] of (seedDonors ? SAMPLE_DONORS : []).entries()) {
      await ctx.db.insert("donors", { ...d, visible: true, order: i + 1 });
    }
    for (const [i, l] of (seedLinks ? SAMPLE_LINKS : []).entries()) {
      await ctx.db.insert("groupLinks", { ...l, order: i + 1 });
    }
    for (const [slug, intros] of Object.entries(seedLinks ? SAMPLE_INTROS : {})) {
      const g = await findGroup(ctx, slug);
      if (g) await ctx.db.patch(g._id, { intros: { ...g.intros, ...intros } });
    }
    return `Seeded: ${[
      seedEvents && "events",
      seedNews && "announcements",
      seedAsks && "asks",
      seedDonors && "donors",
      seedLinks && "links",
    ]
      .filter(Boolean)
      .join(", ") || "nothing (all tables had content)"}.`;
  },
});

/**
 * Post the 2026-27 PAC meeting schedule (lib/pac-meetings.ts) as PAC
 * events. Safe on prod: skips any date that already has a PAC event.
 * Run with: npx convex run seed:pacMeetings [--prod]
 */
export const pacMeetings = internalMutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    const admin = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .first();
    if (admin === null) return "Create an admin account first.";

    let added = 0;
    for (const m of PAC_MEETINGS) {
      const existing = await ctx.db
        .query("events")
        .withIndex("by_group_date", (q) => q.eq("group", "pac").eq("date", m.date))
        .first();
      if (existing !== null) continue;
      await ctx.db.insert("events", {
        group: "pac",
        cohosts: [],
        title: "PAC Meeting",
        date: m.date,
        time: "7:00 PM",
        ends: "8:00 PM",
        tags: ["meeting"],
        place: { kind: "senn", name: m.location ?? "Senn High School" },
        body: "All parents and guardians are welcome. You do not need to be a member to attend. Location and join link are shared the week before on the Senn events page (sennhs.org/apps/events).",
        rsvp: false,
        status: "published",
        createdBy: admin._id,
        es: {
          title: "Reunión del CAP",
          body: "Todos los padres, madres y tutores son bienvenidos. No necesita ser miembro para asistir. El lugar y el enlace se comparten la semana anterior en la página de eventos de Senn (sennhs.org/apps/events).",
          place: m.location ?? "Escuela Secundaria Senn",
        },
      });
      added++;
    }
    return `Added ${added} PAC meetings.`;
  },
});
