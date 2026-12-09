import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchQuery, preloadQuery, preloadedQueryResult } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { GroupsProvider } from "@/components/GroupsProvider";
import GroupPage from "@/components/groups/GroupPage";
import { loc } from "@/lib/i18n/format";
import { chicagoToday } from "@/lib/time";

type Lang = "en" | "es";

/* Server half of /groups/[slug] and /es/groups/[slug]. Groups are data, so
   any slug in the groups table gets a page the moment it's saved. */

export async function groupMetadata(slug: string, lang: Lang): Promise<Metadata> {
  const g = await fetchQuery(api.groups.bySlug, { slug });
  if (!g) return {};
  const full = loc(lang, g.es, "full", g.full);
  const blurb = loc(lang, g.es, "blurb", g.blurb);
  const url = `https://sennparents.com${lang === "es" ? "/es" : ""}/groups/${g.slug}`;
  return {
    title: `${full} | Senn Parents`,
    description: blurb,
    alternates: {
      languages: lang === "es" ? { en: `/groups/${g.slug}` } : { es: `/es/groups/${g.slug}` },
    },
    openGraph: {
      title: `${full} | Senn Parents`,
      description: blurb,
      type: "website",
      url,
      images: ["/Brand-Assets/Logo/senn-parents-final.jpg"],
    },
  };
}

export default async function GroupServer({ slug }: { slug: string }) {
  const [group, groups, links, asks] = await Promise.all([
    preloadQuery(api.groups.bySlug, { slug }),
    preloadQuery(api.groups.list, {}),
    preloadQuery(api.groupLinks.listForGroup, { group: slug }),
    preloadQuery(api.asks.listOpen, { today: chicagoToday(), group: slug }),
  ]);
  if (preloadedQueryResult(group) === null) notFound();
  return (
    <GroupsProvider preloaded={groups}>
      <GroupPage
        preloadedGroup={group}
        preloadedLinks={links}
        preloadedAsks={asks}
      />
    </GroupsProvider>
  );
}
