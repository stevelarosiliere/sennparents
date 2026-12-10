import { v } from "convex/values";

/* Groups live in the `groups` table. A group is referenced everywhere by
   its slug, a short lowercase id that never changes once the group exists
   (events, mailing lists, and roles all point at it). */

export type GroupSlug = string;
export const vGroup = v.string();

/* Submitted events where the parent picked "Not sure" carry this instead of
   a real slug. Real slugs can't start with an underscore, so it can never
   collide. Site admins sort these. */
export const UNSORTED = "_unsorted";

/* Whole-school dates imported from the Senn High School calendar (no
   school, Report Card Pick-Up, finals, graduation). A real group row, kept
   archived so it never shows as a parent group on the site, while admins
   (and anyone given a role on it) edit its events in the dashboard. */
export const SCHOOL = "senn";

export const SLUG_RE = /^[a-z][a-z0-9-]{1,29}$/;

/* The three bands the homepage groups are arranged in. Display names and
   blurbs are in lib/i18n so they can be translated. */
export const TIER_SLUGS = ["governance", "support", "safety"] as const;
export type TierSlug = (typeof TIER_SLUGS)[number];
export const vTier = v.union(...TIER_SLUGS.map((s) => v.literal(s)));

/* Sections a group page can show, in the order an admin picks.
   - announcements, events, about, efforts, contact: built from live data
   - the rest: an optional intro paragraph plus a list of links, both
     edited from the dashboard. They stay hidden until they have content. */
export const SECTION_KEYS = [
  "announcements",
  "events",
  "about",
  "efforts",
  "minutes",
  "bylaws",
  "grants",
  "subcommittees",
  "kyr",
  "resources",
  "contact",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
export const vSection = v.union(...SECTION_KEYS.map((s) => v.literal(s)));

/* Sections whose content is an intro plus links. */
export const LINK_SECTIONS: SectionKey[] = [
  "minutes",
  "bylaws",
  "grants",
  "subcommittees",
  "kyr",
  "resources",
];

export const vContact = v.object({
  role: v.string(),
  name: v.string(),
  email: v.optional(v.string()),
});

export const TAG_SLUGS = [
  "meeting",
  "volunteer",
  "fundraiser",
  "social",
  "training",
  "school",
] as const;
export const vTag = v.union(...TAG_SLUGS.map((s) => v.literal(s)));

export const vGroupRole = v.union(v.literal("lead"), v.literal("editor"));
export type GroupRole = "lead" | "editor";

export const vLanguage = v.union(
  v.literal("en"),
  v.literal("es"),
  v.literal("other"),
);

export const vPlace = v.object({
  kind: v.union(v.literal("senn"), v.literal("offsite"), v.literal("virtual")),
  name: v.string(),
  room: v.optional(v.string()),
  address: v.optional(v.string()),
  virtual: v.optional(v.string()),
});

export const vSlot = v.object({
  label: v.string(),
  open: v.number(),
  filled: v.number(),
});

/* Machine (or hand-corrected) Spanish for a row's text fields, keyed by
   field name. See convex/translate.ts. */
export const vSpanish = v.record(v.string(), v.string());

/* Group colors are used as white-text backgrounds (page hero, pills), so
   they must be dark enough to read on. These pass 4.5:1 against white. */
export const GROUP_PALETTE = [
  "#2E7D32",
  "#A8184E",
  "#0E7490",
  "#6D28D9",
  "#B03A0B",
  "#2C4257",
  "#1D3F8F",
  "#0F766E",
  "#9D174D",
  "#4D7C0F",
  "#92400E",
  "#7E22CE",
  "#BE123C",
  "#374151",
];

function channel(c: number) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

/** WCAG contrast ratio of a #rrggbb color against white. */
export function contrastOnWhite(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const l =
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255);
  return 1.05 / (l + 0.05);
}

export function colorProblem(hex: string): string | null {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return "Pick a color like #2E7D32";
  if (contrastOnWhite(hex) < 4.5) {
    return "That color is too light for white text. Pick a darker one.";
  }
  return null;
}
