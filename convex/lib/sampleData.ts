/* The mockup's sample events and announcements, used only by
   convex/seed.ts to fill a dev deployment. Not real Senn content. */
import type { SennEvent } from "../../lib/umbrella-data";
import type { SectionKey } from "./groups";

export const SAMPLE_EVENTS: SennEvent[] = [
  {
    id: "pac-kickoff",
    groups: ["pac"],
    title: "PAC Meeting: Back to School Kickoff",
    date: "2026-08-25",
    time: "7:00 PM",
    ends: "8:30 PM",
    tags: ["meeting"],
    place: {
      kind: "senn",
      name: "Senn Library",
      room: "Second floor, room 210",
      virtual: "https://meet.google.com/qrh-ggsj-wcr",
    },
    body: "First meeting of the year. Budget review, the meeting calendar, and what the Title I family engagement money can actually be spent on. Spanish interpretation is standing.",
    rsvp: true,
  },
  {
    id: "home-opener",
    groups: ["athletics"],
    title: "Home Opener vs. Amundsen",
    date: "2026-08-28",
    time: "6:30 PM",
    tags: ["social"],
    place: { kind: "senn", name: "Senn Field" },
    body: "Bulldogs open the season at home. Concessions run by the Athletic Boosters, all proceeds to uniforms.",
    rsvp: false,
  },
  {
    id: "fall-fundraiser",
    groups: ["fos", "arts"],
    title: "Fall Fundraiser Planning Session",
    date: "2026-09-02",
    time: "6:00 PM",
    ends: "7:30 PM",
    tags: ["fundraiser", "meeting"],
    place: {
      kind: "offsite",
      name: "Little Red Nest",
      address: "5717 N Clark St, Chicago IL 60660",
    },
    body: "Friends of Senn and the Arts Boosters plan the fall campaign together. Bring ideas and a laptop.",
    rsvp: true,
  },
  {
    id: "kyr-training",
    groups: ["icewatch", "bac"],
    title: "Know Your Rights Training (English and Spanish)",
    date: "2026-09-05",
    time: "10:00 AM",
    ends: "12:00 PM",
    tags: ["training"],
    place: { kind: "senn", name: "Senn Auditorium" },
    body: "Two hour training, run in both languages at the same time. Free. Printed rights cards go home with everyone who attends.",
    rsvp: true,
  },
  {
    id: "bac-breakfast",
    groups: ["bac"],
    title: "BAC Welcome Breakfast",
    date: "2026-09-09",
    time: "8:15 AM",
    tags: ["social", "meeting"],
    place: { kind: "senn", name: "Senn Cafeteria" },
    body: "Coffee, breakfast, and an introduction to what the Bilingual Advisory Committee does. Interpretation provided.",
    rsvp: true,
  },
  {
    id: "lsc-info",
    groups: ["lsc"],
    title: "LSC Information Night",
    date: "2026-09-15",
    time: "6:30 PM",
    tags: ["meeting"],
    place: {
      kind: "virtual",
      name: "Zoom",
      virtual: "https://us06web.zoom.us/j/0000000000",
    },
    body: "What the Local School Council does, what the seats are, and how the elections work. Virtual so anyone can drop in.",
    rsvp: false,
  },
  {
    id: "teacher-breakfast",
    groups: ["fos"],
    title: "Teacher Appreciation Breakfast",
    date: "2026-09-18",
    time: "7:30 AM",
    tags: ["volunteer"],
    place: { kind: "senn", name: "Senn Cafeteria" },
    body: "We feed the whole staff before first period. Setup starts at 6:45 AM.",
    rsvp: true,
    slots: [
      { label: "Setup, 6:45 to 7:30 AM", open: 2, filled: 4 },
      { label: "Serving, 7:30 to 8:15 AM", open: 3, filled: 5 },
      { label: "Cleanup, 8:15 to 9:00 AM", open: 4, filled: 1 },
    ],
  },
  {
    id: "concessions",
    groups: ["athletics"],
    title: "Booster Concessions Volunteer Night",
    date: "2026-09-24",
    time: "5:30 PM",
    tags: ["volunteer", "fundraiser"],
    place: { kind: "senn", name: "Senn Field House" },
    body: "Two hour shifts at the stand. No experience needed, we train you in ten minutes. Proceeds fund uniforms.",
    rsvp: true,
    slots: [
      { label: "First half, 5:30 to 7:00 PM", open: 3, filled: 3 },
      { label: "Second half, 7:00 to 8:30 PM", open: 5, filled: 1 },
    ],
  },
];

export const SAMPLE_ANNOUNCEMENTS = [
  {
    group: "pac",
    title: "May minutes posted, laptop purchase approved",
    date: "2026-08-08",
    body: "The cabinet and laptop quotes were approved 9 to 0. Full minutes are on the PAC page.",
  },
  {
    group: "fos",
    title: "Classroom grant applications open August 20",
    date: "2026-08-07",
    body: "Teachers can request up to $500 per classroom. Two week window, decisions by mid September.",
  },
  {
    group: "icewatch",
    title: "New Know Your Rights cards, English and Spanish",
    date: "2026-08-05",
    body: "Printed cards are in the main office and at every Ice Watch table. Free, take as many as you need.",
  },
  {
    group: "athletics",
    title: "Fall sports physicals due August 22",
    date: "2026-08-04",
    body: "No physical on file means no practice. The nurse has walk in hours Thursday afternoons.",
  },
  {
    group: "bac",
    title: "Interpretation now standing at every meeting",
    date: "2026-08-01",
    body: "Spanish interpretation is confirmed for all BAC and PAC meetings this year. Other languages on request.",
  },
  {
    group: "arts",
    title: "Season announced: fall play, winter concert, spring showcase",
    date: "2026-07-29",
    body: "Three productions this year plus the spring art walk. Volunteer slots open in September.",
  },
];

/* Open asks. Deadlines move with the events; no deadline means ongoing. */
export const SAMPLE_ASKS = [
  {
    group: "fos",
    title: "Library volunteer day",
    ask: "We need 12 parents to sort and shelve the new collection.",
    deadline: "2026-08-23",
    cta: "Sign up",
  },
  {
    group: "arts",
    title: "Fall play costume fund",
    ask: "Raising $2,400 for costumes and set materials.",
    deadline: "2026-09-15",
    cta: "Donate",
  },
  {
    group: "athletics",
    title: "Concession stand shifts",
    ask: "Two hour shifts at home games. Proceeds fund uniforms.",
    cta: "Take a shift",
  },
  {
    group: "icewatch",
    title: "Rapid response phone tree",
    ask: "Volunteers to hold a slot on the response rotation.",
    cta: "Volunteer",
  },
];

export const SAMPLE_DONORS = [
  { group: "fos", name: "Lobos Pizza", gave: "30 pizzas for the volunteer day", schoolYear: "2026-27" },
  { group: "athletics", name: "Bark Bark Club", gave: "Athletic gear for the fall season", schoolYear: "2026-27" },
  { group: "fos", name: "Little Red Nest", gave: "Meeting space, every month", schoolYear: "2026-27" },
  { group: "arts", name: "The Glenwood", gave: "Raffle prizes for the spring benefit", schoolYear: "2026-27" },
];

type SampleLink = {
  group: string;
  section: SectionKey;
  label: string;
  url?: string;
  note?: string;
  heading?: string;
};

export const SAMPLE_LINKS: SampleLink[] = [
  { group: "pac", section: "minutes", heading: "2026-2027", label: "September 2026 meeting minutes", note: "Posted Sep 2026", url: "https://example.com/minutes-sep" },
  { group: "pac", section: "minutes", heading: "2026-2027", label: "August 2026 meeting minutes", note: "Posted Aug 2026", url: "https://example.com/minutes-aug" },
  { group: "pac", section: "minutes", heading: "2025-2026", label: "All 2025-2026 minutes (one doc)", note: "Updated Jun 2026", url: "https://example.com/minutes-2025" },
  { group: "pac", section: "bylaws", label: "PAC bylaws (current)", note: "Adopted 2026", url: "https://example.com/bylaws" },
  { group: "fos", section: "grants", label: "Library collection refresh", note: "$3,200" },
  { group: "fos", section: "grants", label: "Classroom laptops", note: "$2,800" },
  { group: "fos", section: "subcommittees", label: "Grants Committee", note: "Reviews classroom requests" },
  { group: "fos", section: "subcommittees", label: "Events Committee", note: "Fundraisers and community nights" },
  { group: "icewatch", section: "kyr", label: "KYR card (English)", url: "https://example.com/kyr-en" },
  { group: "icewatch", section: "kyr", label: "Tarjeta KYR (Español)", url: "https://example.com/kyr-es" },
  { group: "icewatch", section: "resources", label: "Family safety plan template", note: "PDF, EN/ES", url: "https://example.com/plan" },
  { group: "icewatch", section: "resources", label: "Legal aid and immigration attorneys", note: "Directory", url: "https://example.com/legal" },
];

export const SAMPLE_INTROS: Record<string, Record<string, string>> = {
  fos: {
    grants:
      "Teachers and staff can request funding for classroom needs, field trips, and program costs. Applications open twice a year.",
  },
  icewatch: {
    kyr: "Every family has rights regardless of status. Trainings run monthly in English and Spanish, and cards are free in the main office.",
  },
};
