import { ABOUT, SRC } from "./content";
import { ORG_ID, SCHOOL_ID } from "@/components/seo/SiteJsonLd";

/* Page-level JSON-LD for /senn-high-school: the FAQ (also shown on the
   page), breadcrumbs, and extra facts on the school entity. */
export default function AboutJsonLd({ lang }: { lang: "en" | "es" }) {
  const c = ABOUT[lang];
  const url = `https://sennparents.com${lang === "es" ? "/es" : ""}/senn-high-school`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: c.h1,
        description: c.answer,
        inLanguage: lang === "es" ? "es-US" : "en-US",
        publisher: { "@id": ORG_ID },
        about: { "@id": SCHOOL_ID },
        dateModified: "2026-12-09",
        citation: Object.values(SRC),
      },
      {
        "@type": "HighSchool",
        "@id": SCHOOL_ID,
        sameAs: [SRC.overview, "https://www.sennhs.org"],
        foundingDate: "1913-02-03",
        numberOfStudents: 1307,
        description:
          "Chicago Public Schools wall-to-wall IB World School with a Fine and Performing Arts magnet (dance, theatre, visual arts, music) in Edgewater, Chicago.",
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: c.faq.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Senn Parents", item: `https://sennparents.com${lang === "es" ? "/es" : ""}` },
          { "@type": "ListItem", position: 2, name: c.eyebrow, item: url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />;
}
