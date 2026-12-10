/* Senn Parents: shared types and helpers for the public pages. Groups,
   events, announcements, asks, and donors all live in Convex and are
   edited from the dashboard; nothing here is content. */

import type { FunctionReturnType } from "convex/server";
import type { api } from "../convex/_generated/api";
import type { GroupSlug } from "../convex/lib/groups";
import { DICTS } from "./i18n/dict";
import { loc } from "./i18n/format";

export type { GroupSlug };
export { TIER_SLUGS, UNSORTED, SCHOOL } from "../convex/lib/groups";
import { SCHOOL } from "../convex/lib/groups";

type Lang = "en" | "es";

export type Group = FunctionReturnType<typeof api.groups.list>[number];
export type Ask = FunctionReturnType<typeof api.asks.listOpen>[number];
export type Donor = FunctionReturnType<typeof api.donors.listVisible>[number];

export type EventSlot = { label: string; open: number; filled: number };

export type SennEvent = {
  id: string;
  groups: GroupSlug[];
  title: string;
  date: string;
  time: string;
  ends?: string;
  tags: string[];
  place: {
    kind: "senn" | "offsite" | "virtual";
    name: string;
    room?: string;
    address?: string;
    virtual?: string;
  };
  body: string;
  rsvp: boolean;
  slots?: EventSlot[];
  es?: Record<string, string>;
};

/* Event type colors. Labels are in lib/i18n/dict.ts. */
export const TAG_COLORS: Record<string, string> = {
  meeting: "var(--pac)",
  volunteer: "var(--athletics)",
  fundraiser: "var(--fos)",
  social: "var(--arts)",
  training: "var(--icewatch)",
  school: "#4B5563",
};

/* Imported whole-school dates have no group row; name and color them here. */
const SCHOOL_NAME = { en: "Senn High School", es: "Escuela Senn" };
const SCHOOL_COLOR = "#4B5563";

/** Group lookups that read from the groups list instead of a constant. */
export function groupTools(groups: Group[], lang: Lang = "en") {
  const bySlug = new Map(groups.map((g) => [g.slug, g]));
  const name = (slug: string) => {
    const g = bySlug.get(slug);
    if (!g && slug === SCHOOL) return SCHOOL_NAME[lang];
    return g ? loc(lang, g.es, "name", g.name) : slug;
  };
  const full = (slug: string) => {
    const g = bySlug.get(slug);
    if (!g && slug === SCHOOL) return SCHOOL_NAME[lang];
    return g ? loc(lang, g.es, "full", g.full) : slug;
  };
  return {
    bySlug,
    name,
    full,
    color: (slug: string) =>
      bySlug.get(slug)?.color ?? (slug === SCHOOL ? SCHOOL_COLOR : "var(--ink-40)"),
    inTier: (tier: string) => groups.filter((g) => g.tier === tier),
    joinable: () => groups.filter((g) => g.joinable),
  };
}

/* Where an event happens, rendered honestly: a real address when it is off
   site, the word Virtual when there is no room to walk into. */
export function placeLine(ev: SennEvent, lang: Lang = "en") {
  const p = ev.place;
  if (p.kind === "virtual") return DICTS[lang].event.virtual;
  const name = loc(lang, ev.es, "place", p.name);
  if (p.kind === "offsite") return p.address ? `${name} · ${p.address}` : name;
  const room = loc(lang, ev.es, "room", p.room);
  return room ? `${name} · ${room}` : name;
}

export function mapLink(ev: SennEvent) {
  const p = ev.place;
  if (p.kind === "offsite")
    return p.address
      ? `https://maps.google.com/?q=${encodeURIComponent(p.address)}`
      : null;
  if (p.kind === "senn")
    return `https://maps.google.com/?q=${encodeURIComponent(
      "Nicholas Senn High School, 5900 N Glenwood Ave, Chicago IL 60660"
    )}`;
  return null;
}

export function openSlots(ev: SennEvent) {
  if (!ev.slots) return 0;
  return ev.slots.reduce((n, s) => n + s.open, 0);
}
