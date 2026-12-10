import type { MetadataRoute } from "next";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

const BASE = "https://sennparents.com";

/* Every public page, English and Spanish, with each pair cross-linked so
   search engines serve the right language. Group pages come from the
   groups table, so a new group lands here on its own. */
export const revalidate = 3600;

type Pair = { en: string; es?: string; priority: number; freq: "daily" | "weekly" | "monthly" | "yearly" };

const PAGES: Pair[] = [
  { en: "/", es: "/es", priority: 1, freq: "daily" },
  { en: "/senn-high-school", es: "/es/senn-high-school", priority: 0.9, freq: "monthly" },
  { en: "/news", es: "/es/news", priority: 0.7, freq: "daily" },
  { en: "/survey-results", es: "/es/survey-results", priority: 0.8, freq: "monthly" },
  { en: "/join", es: "/unase", priority: 0.7, freq: "monthly" },
  { en: "/events/submit", es: "/es/events/submit", priority: 0.4, freq: "monthly" },
  { en: "/minutes", priority: 0.5, freq: "monthly" },
  { en: "/survey-report", priority: 0.4, freq: "yearly" },
];

function entry(p: Pair, now: Date): MetadataRoute.Sitemap {
  const languages = p.es ? { en: BASE + p.en, es: BASE + p.es } : undefined;
  const one = (path: string) => ({
    url: BASE + path,
    lastModified: now,
    changeFrequency: p.freq,
    priority: p.priority,
    ...(languages ? { alternates: { languages } } : {}),
  });
  return p.es ? [one(p.en), one(p.es)] : [one(p.en)];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  let groups: { slug: string }[] = [];
  try {
    groups = await fetchQuery(api.groups.list, {});
  } catch {
    // Convex unreachable at build time: still ship the static pages.
  }
  const pairs: Pair[] = [
    ...PAGES,
    ...groups.map((g) => ({
      en: `/groups/${g.slug}`,
      es: `/es/groups/${g.slug}`,
      priority: 0.8,
      freq: "weekly" as const,
    })),
  ];
  return pairs.flatMap((p) => entry(p, now));
}
