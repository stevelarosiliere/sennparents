import { v } from "convex/values";
import { internalAction, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { queueSpanish } from "./lib/spanish";
import { SCHOOL, type GroupSlug } from "./lib/groups";
import type { Doc } from "./_generated/dataModel";

/* Senn High School's public calendar (Edlio iCal) → our events table.

   Runs hourly from crons.ts. Only parent-facing events come over, each filed
   under the group it belongs to: PAC/LSC/BAC/Friends of Senn meetings to
   those groups, shows to Arts Boosters, games to Athletic Boosters, and
   school-wide dates (no school, Report Card Pick-Up, finals, graduation,
   college nights) under SCHOOL. Staff days, appreciation days, club
   meetings and in-class celebrations stay off the site.

   Imported rows carry `source`. A lead can edit an imported event: once its
   fields no longer match what the import last wrote, the sync leaves it
   alone for good. Events that drop off the school calendar are removed,
   unless edited. Hand-posted events (no `source`) are never touched. */

const FEED = "https://www.sennhs.org/apps/events/ical/?id=0";
const HORIZON_DAYS = 300;

type Place = Doc<"events">["place"];
type Tag = Doc<"events">["tags"][number];

export type Imported = {
  uid: string;
  url: string;
  group: GroupSlug;
  tags: Tag[];
  title: string;
  date: string;
  time: string;
  ends?: string;
  place: Place;
  body: string;
};

/* ---------- iCal parsing (just what Edlio emits) ---------- */

type Raw = Record<string, string> & { _startAllDay?: string; _endAllDay?: string };

export function parseIcs(text: string): Raw[] {
  const unfolded = text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "");
  const out: Raw[] = [];
  for (const block of unfolded.split("BEGIN:VEVENT").slice(1)) {
    const body = block.split("END:VEVENT")[0];
    const ev: Raw = {};
    for (const line of body.split("\n")) {
      const i = line.indexOf(":");
      if (i < 0) continue;
      const head = line.slice(0, i);
      const key = head.split(";")[0];
      ev[key] = line
        .slice(i + 1)
        .replace(/\\n/gi, "\n")
        .replace(/\\([,;\\])/g, "$1");
      if (key === "DTSTART" && head.includes("VALUE=DATE")) ev._startAllDay = "1";
      if (key === "DTEND" && head.includes("VALUE=DATE")) ev._endAllDay = "1";
    }
    out.push(ev);
  }
  return out;
}

const iso = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;

function clock(dt: string): string | null {
  const m = dt.match(/T(\d{2})(\d{2})/);
  if (!m) return null;
  const h = Number(m[1]);
  const mm = m[2];
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mm} ${h < 12 ? "AM" : "PM"}`;
}

function addDays(isoDate: string, n: number) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pretty = (isoDate: string) =>
  `${MONTHS[Number(isoDate.slice(5, 7)) - 1]} ${Number(isoDate.slice(8, 10))}`;

/* ---------- Which events, and where they go ---------- */

const SKIP = [
  /^Staff PD$/i,
  /Week!|Day!(?<!Senior Day!)/i,
  /\bIB LOTM\b|\bIB EVALUATION\b/i,
  /Celebration \(2[ab]\)/i,
  /rehearsal/i,
  /Tapestry 360/i,
  /\bPEIRCE\b/i,
  /Birthday!/i,
  /Club Meeting|Association Meeting/i,
  /\bFT\b/, // class field trips
];

const RULES: { test: RegExp; group: GroupSlug; tag: Tag }[] = [
  { test: /\bPAC\b/, group: "pac", tag: "meeting" },
  { test: /\bLSC\b/, group: "lsc", tag: "meeting" },
  { test: /\bBAC\b/, group: "bac", tag: "meeting" },
  { test: /Friends of Senn/i, group: "fos", tag: "meeting" },
  {
    test: /No School|Winter Break|Spring Break|Report Card|Conferences|Last Day of School|End of .*Quarter|Finals|Graduation|Diploma|Semester 2|Grades Due|Final Make/i,
    group: SCHOOL,
    tag: "school",
  },
  {
    test: /Expo|Decision Day|Signing Day|Honor Roll|\bACT\b|Prom|Senior Day|ESPY|Cap\/ ?Gown|Senior Lock|Senior Exam|Retakes|Breakfast of Champions|Spirit Week/i,
    group: SCHOOL,
    tag: "school",
  },
  {
    test: /Theat|Dance|Music|\bShow\b|Musical|\bArt\b|Vocal|Instrumental|Improv|Word on the Street/i,
    group: "arts",
    tag: "social",
  },
  {
    test: /Basketball|Swim|Wrestl|Cheer|Volleyball|Soccer|Baseball|Softball|Track|Tennis|Football|Water Polo|Lacrosse|Cross Country|Golf|Bowling|Badminton|Sports Team/i,
    group: "athletics",
    tag: "social",
  },
];

const SENN_ROOMS = /^(Senn Hall|Room \d+|Vestibule|South Gym|North Gym|IB Lounge|Library|Media Center|Auditorium|Cafeteria|Rm \d+)$/i;
const SENN = "Nicholas Senn High School";

const UNKNOWN: Place = { kind: "offsite", name: "Location on the school calendar" };

/** Pull the place out of the title, and leave a clean title behind. Never
    guesses: if the school calendar doesn't say where, the event says so. */
function placeFrom(
  summary: string,
  location: string,
  group: GroupSlug,
): { title: string; place: Place; tbd: boolean; timeTbd: boolean } {
  let title = summary.replace(/\s+/g, " ").trim();
  let tbd = false;
  let timeTbd = false;
  if (/\(Location TBD\)/i.test(title)) {
    tbd = true;
    title = title.replace(/\s*\(Location TBD\)/i, "");
  }
  if (/\(Time TBD\)/i.test(title)) {
    timeTbd = true;
    title = title.replace(/\s*\(Time TBD\)/i, "");
  }
  const out = (place: Place, t = title) => ({ title: t.trim(), place, tbd, timeTbd });

  // "LSC Meeting Room 115"
  const room = title.match(/\s+(Room \d+)$/i);
  if (room) return out({ kind: "senn", name: SENN, room: room[1] }, title.slice(0, room.index));

  // A trailing "(...)" is a place only when it names one we recognize.
  const paren = title.match(/\s*\(([^()]+)\)\s*$/);
  if (paren) {
    const inside = paren[1].replace(/^@\s*/, "").trim();
    const rest = title.slice(0, paren.index);
    if (SENN_ROOMS.test(inside)) return out({ kind: "senn", name: SENN, room: inside }, rest);
    if (/Theat|SPACE|\bHS\b|High School|Library|Center|Park|Arie Crown/i.test(inside))
      return out({ kind: "offsite", name: inside }, rest);
    if (/^Home$/i.test(inside)) return out({ kind: "senn", name: SENN }, rest);
    // Anything else ("January", "Alumni Night", "during lunches") stays in the title.
  }
  if (location.trim()) {
    const loc = location.trim();
    return out(SENN_ROOMS.test(loc) ? { kind: "senn", name: SENN, room: loc } : { kind: "offsite", name: loc });
  }
  // Away games: "Girls Basketball @ Von Steuben", "Wrestling @ Lake View vs. ..."
  const away = title.match(/\s@\s*([^-(]+?)(?:\s+vs\.|\s+-|$)/);
  if (away) return out({ kind: "offsite", name: away[1].trim() });
  // Home games say "vs." Other sports listings don't say where.
  if (group === "athletics") return out(/\bvs\./i.test(title) ? { kind: "senn", name: SENN } : UNKNOWN);
  if (group === "arts" || group === "fos" || group === "bac" || group === "pac") return out(UNKNOWN);
  if (/Prom|Graduation Ceremony|ESPY/i.test(title)) return out(UNKNOWN);
  return out({ kind: "senn", name: SENN });
}

function describe(raw: Raw): string {
  return (raw.DESCRIPTION ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<a [^>]*>\s*Read more\s*<\/a>/gi, "")
    .replace(/<a [^>]*href=["']\s*([^"']+)["'][^>]*>([^<]*)<\/a>/gi, "$2 ($1)")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .trim();
}

export function classify(raw: Raw, today: string, horizon: string): Imported | null {
  if (raw.RRULE) return null; // only clubs, staff days, and past series repeat
  const summary = (raw.SUMMARY ?? "").trim();
  const start = raw.DTSTART ?? "";
  if (!summary || !start || !raw.UID) return null;
  const date = iso(start);
  if (date < today || date > horizon) return null;
  if (SKIP.some((re) => re.test(summary))) return null;
  const rule = RULES.find((r) => r.test.test(summary));
  if (!rule) return null;

  const { title: placed, place, tbd, timeTbd } = placeFrom(summary, raw.LOCATION ?? "", rule.group);
  let title = placed;
  let time: string;
  let ends: string | undefined;
  const notes: string[] = [];

  if (timeTbd) {
    time = "Time TBD";
  } else if (raw._startAllDay || !clock(start)) {
    time = "All day";
    if (raw.DTEND && raw._endAllDay) {
      const last = addDays(iso(raw.DTEND), -1);
      if (last > date) notes.push(`Through ${pretty(last)}.`);
    }
  } else {
    time = clock(start)!;
    if (raw.DTEND && iso(raw.DTEND) === date) {
      const end = clock(raw.DTEND);
      if (end && end !== time) ends = end;
    }
  }
  // Friends of Senn meets at 6:30 PM (confirmed by the parent group,
  // Dec 2026). The school calendar's one-off entries say 6:00.
  if (rule.group === "fos" && time !== "All day") {
    time = "6:30 PM";
    ends = undefined;
  }
  if (tbd) notes.push("Location to be confirmed.");
  const desc = describe(raw);
  if (desc && desc !== summary) notes.push(desc);
  const url = (raw.URL ?? "").trim() || "https://www.sennhs.org/apps/events/";
  notes.push(`From the Senn High School calendar: ${url}`);

  return {
    uid: raw.UID,
    url,
    group: rule.group,
    tags: [rule.tag],
    title: title.replace(/\s{2,}/g, " ").trim(),
    date,
    time,
    ends,
    place,
    body: notes.join("\n\n"),
  };
}

function chicagoToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date());
}

/* ---------- Sync ---------- */

export const sync = internalAction({
  args: {},
  returns: v.string(),
  handler: async (ctx): Promise<string> => {
    const res = await fetch(FEED, { headers: { Accept: "text/calendar" } });
    const text = await res.text();
    if (!res.ok || !text.startsWith("BEGIN:VCALENDAR")) {
      // Blocked or down: change nothing rather than wipe the calendar.
      return `Feed unavailable (${res.status}). Nothing changed.`;
    }
    const today = chicagoToday();
    const horizon = addDays(today, HORIZON_DAYS);
    const items = parseIcs(text)
      .map((r) => classify(r, today, horizon))
      .filter((x): x is Imported => x !== null);
    const result: string = await ctx.runMutation(internal.schoolCalendar.apply, { items, today, horizon });
    return result;
  },
});

const vItem = v.object({
  uid: v.string(),
  url: v.string(),
  group: v.string(),
  tags: v.array(v.union(v.literal("meeting"), v.literal("volunteer"), v.literal("fundraiser"), v.literal("social"), v.literal("training"), v.literal("school"))),
  title: v.string(),
  date: v.string(),
  time: v.string(),
  ends: v.optional(v.string()),
  place: v.object({
    kind: v.union(v.literal("senn"), v.literal("offsite"), v.literal("virtual")),
    name: v.string(),
    room: v.optional(v.string()),
    address: v.optional(v.string()),
    virtual: v.optional(v.string()),
  }),
  body: v.string(),
});

/** The fields the import owns. If a row no longer matches, someone edited it. */
function signature(x: {
  group: string; tags: string[]; title: string; date: string; time: string;
  ends?: string; place: Place; body: string;
}) {
  return JSON.stringify([x.group, x.tags, x.title, x.date, x.time, x.ends ?? null, x.place, x.body]);
}

export const apply = internalMutation({
  args: { items: v.array(vItem), today: v.string(), horizon: v.string() },
  returns: v.string(),
  handler: async (ctx, { items, today, horizon }) => {
    let added = 0, updated = 0, removed = 0, kept = 0;
    // The owner of whole-school dates: an archived group, so it's editable
    // in the dashboard but never listed as a parent group.
    if ((await ctx.db.query("groups").withIndex("by_slug", (q) => q.eq("slug", SCHOOL)).unique()) === null) {
      const last = await ctx.db.query("groups").withIndex("by_order").order("desc").first();
      await ctx.db.insert("groups", {
        slug: SCHOOL,
        name: "Senn High School",
        full: "Senn High School calendar",
        tier: "governance",
        color: "#4B5563",
        blurb: "School-wide dates from the Senn High School calendar.",
        who: "Every Senn family",
        joinable: false,
        infoNote: "Imported hourly from sennhs.org.",
        sections: [],
        contacts: [],
        order: (last?.order ?? 0) + 1,
        archived: true,
      });
    }
    const seen = new Set<string>();
    for (const it of items) {
      seen.add(it.uid);
      const skipped = await ctx.db.query("importSkips").withIndex("by_uid", (q) => q.eq("uid", it.uid)).first();
      if (skipped) continue;
      const { uid, url, ...fields } = it;
      const sig = signature(fields);
      const row = await ctx.db
        .query("events")
        .withIndex("by_source_uid", (q) => q.eq("source.uid", uid))
        .unique();
      if (row === null) {
        const id = await ctx.db.insert("events", {
          ...fields,
          cohosts: [],
          rsvp: false,
          status: "published",
          source: { kind: "sennhs", uid, url, sig },
        });
        await queueSpanish(ctx, "events", id);
        added++;
        continue;
      }
      const edited = row.source && signature(row) !== row.source.sig;
      if (edited) { kept++; continue; }
      if (row.source?.sig === sig) continue;
      await ctx.db.patch(row._id, { ...fields, ends: fields.ends, source: { kind: "sennhs", uid, url, sig } });
      await queueSpanish(ctx, "events", row._id);
      updated++;
    }
    // Gone from the school calendar (within the window we sync): take it down.
    const ours = await ctx.db
      .query("events")
      .withIndex("by_status_date", (q) => q.eq("status", "published").gte("date", today))
      .take(1000);
    for (const row of ours) {
      if (!row.source || row.date > horizon || seen.has(row.source.uid)) continue;
      if (signature(row) !== row.source.sig) { kept++; continue; }
      await ctx.db.delete(row._id);
      removed++;
    }
    return `School calendar: ${added} added, ${updated} updated, ${removed} removed, ${kept} edited by a lead and left alone.`;
  },
});
