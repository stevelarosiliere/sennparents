import type { SectionKey, TierSlug } from "./groups";

/* The seven groups the site launched with, used by seed:groups to fill an
   empty `groups` table. After that the dashboard owns them. Spanish is
   written by hand here; later edits get machine translation. */

type Seed = {
  slug: string;
  name: string;
  full: string;
  tier: TierSlug;
  color: string;
  blurb: string;
  who: string;
  joinable: boolean;
  infoNote?: string;
  parent?: string;
  sections: SectionKey[];
  contacts: { role: string; name: string }[];
  es: Record<string, string>;
};

export const GROUP_SEED: Seed[] = [
  {
    slug: "pac",
    name: "PAC",
    full: "Parent Advisory Council",
    tier: "governance",
    color: "#2E7D32",
    blurb: "The parent voice on how Senn spends its Title I family engagement budget.",
    who: "Any Senn parent or guardian. No election required to attend.",
    joinable: true,
    sections: ["announcements", "events", "about", "efforts", "minutes", "bylaws", "grants", "contact"],
    contacts: [
      { role: "Chair", name: "Jason Menard" },
      { role: "Vice Chair", name: "Katie Denny" },
      { role: "Secretary", name: "Kathryn Clark" },
      { role: "Outreach", name: "Steve Larosiliere" },
    ],
    es: {
      name: "CAP",
      full: "Consejo Asesor de Padres",
      blurb: "La voz de los padres sobre cómo Senn gasta su presupuesto de participación familiar del Título I.",
      who: "Cualquier padre, madre o tutor de Senn. No se requiere elección para asistir.",
      "contact.0": "Presidente",
      "contact.1": "Vicepresidenta",
      "contact.2": "Secretaria",
      "contact.3": "Difusión",
    },
  },
  {
    slug: "lsc",
    name: "LSC",
    full: "Local School Council",
    tier: "governance",
    color: "#1D3F8F",
    blurb: "The elected council that approves the school budget, the improvement plan, and the principal contract.",
    who: "Elected seats for parents, community members, teachers, and students.",
    joinable: false,
    infoNote: "Information only, pending a vote by the parent group.",
    sections: ["about", "contact"],
    contacts: [
      { role: "Chair", name: "Vacant" },
      { role: "Parent Reps", name: "6 elected seats" },
      { role: "Community Reps", name: "2 elected seats" },
      { role: "Principal", name: "Ex officio" },
    ],
    es: {
      name: "LSC",
      full: "Consejo Escolar Local",
      blurb: "El consejo electo que aprueba el presupuesto escolar, el plan de mejoramiento y el contrato del director.",
      who: "Puestos electos para padres, miembros de la comunidad, maestros y estudiantes.",
      infoNote: "Solo información, en espera de una votación del grupo de padres.",
      "contact.0": "Presidencia",
      "contact.1": "Representantes de padres",
      "contact.2": "Representantes de la comunidad",
      "contact.3": "Director",
    },
  },
  {
    slug: "bac",
    name: "BAC",
    full: "Bilingual Advisory Committee",
    tier: "governance",
    color: "#0E7490",
    blurb: "Families of multilingual learners shaping how Senn serves their students.",
    who: "Parents of students in bilingual or EL programs. Interpretation provided.",
    joinable: true,
    sections: ["announcements", "events", "about", "minutes", "bylaws", "grants", "contact"],
    contacts: [],
    es: {
      name: "BAC",
      full: "Comité Asesor Bilingüe",
      blurb: "Familias de estudiantes multilingües que deciden cómo Senn atiende a sus hijos.",
      who: "Padres de estudiantes en programas bilingües o de inglés como segundo idioma. Hay interpretación.",
    },
  },
  {
    slug: "fos",
    name: "Friends of Senn",
    full: "Friends of Senn",
    tier: "support",
    color: "#A8184E",
    blurb: "Fundraising and direct support for classrooms, teachers, and school programs.",
    who: "Parents, alumni, neighbors, and local businesses.",
    joinable: true,
    sections: ["announcements", "events", "about", "efforts", "minutes", "bylaws", "grants", "subcommittees", "contact"],
    contacts: [],
    es: {
      name: "Amigos de Senn",
      full: "Amigos de Senn",
      blurb: "Recaudación de fondos y apoyo directo para salones, maestros y programas escolares.",
      who: "Padres, exalumnos, vecinos y negocios locales.",
    },
  },
  {
    slug: "arts",
    name: "Arts Boosters",
    full: "Senn Arts Boosters",
    tier: "support",
    color: "#6D28D9",
    blurb: "Backing theatre, music, dance, and visual arts at Senn.",
    who: "Families of arts students and anyone who shows up for opening night.",
    joinable: true,
    parent: "fos",
    sections: ["announcements", "events", "about", "efforts", "contact"],
    contacts: [],
    es: {
      name: "Apoyo a las Artes",
      full: "Club de Apoyo a las Artes de Senn",
      blurb: "Apoyamos el teatro, la música, la danza y las artes visuales en Senn.",
      who: "Familias de estudiantes de artes y cualquiera que llegue a la noche de estreno.",
    },
  },
  {
    slug: "athletics",
    name: "Athletic Boosters",
    full: "Senn Athletic Boosters",
    tier: "support",
    color: "#B03A0B",
    blurb: "Uniforms, equipment, concessions, and crowds for every Bulldogs team.",
    who: "Families of athletes and anyone who fills the bleachers.",
    joinable: true,
    sections: ["announcements", "events", "about", "efforts", "contact"],
    contacts: [],
    es: {
      name: "Apoyo Deportivo",
      full: "Club de Apoyo Deportivo de Senn",
      blurb: "Uniformes, equipo, concesiones y público para cada equipo de los Bulldogs.",
      who: "Familias de atletas y cualquiera que llene las gradas.",
    },
  },
  {
    slug: "icewatch",
    name: "Ice Watch",
    full: "Senn Ice Watch",
    tier: "safety",
    color: "#2C4257",
    blurb: "Know Your Rights training and rapid response so every family stays safe.",
    who: "Any family who wants to be trained or supported.",
    joinable: true,
    sections: ["announcements", "events", "about", "kyr", "resources", "contact"],
    contacts: [],
    es: {
      name: "Ice Watch",
      full: "Senn Ice Watch",
      blurb: "Capacitación sobre sus derechos y respuesta rápida para que cada familia esté segura.",
      who: "Cualquier familia que quiera capacitarse o recibir apoyo.",
    },
  },
];
