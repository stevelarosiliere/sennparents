/* Site-wide entity graph (schema.org JSON-LD). Senn Parents is the
   organization; Nicholas Senn High School is a separate entity it is about.
   The site is never marked up as if it were the school. */

const BASE = "https://sennparents.com";

export const ORG_ID = `${BASE}/#organization`;
export const SCHOOL_ID = `${BASE}/#senn-high-school`;
export const SITE_ID = `${BASE}/#website`;

export const SENN_SCHOOL = {
  "@type": "HighSchool",
  "@id": SCHOOL_ID,
  name: "Nicholas Senn High School",
  alternateName: ["Senn High School", "Senn"],
  url: "https://www.sennhs.org",
  address: {
    "@type": "PostalAddress",
    streetAddress: "5900 N. Glenwood Ave",
    addressLocality: "Chicago",
    addressRegion: "IL",
    postalCode: "60660",
    addressCountry: "US",
  },
  containedInPlace: { "@type": "Place", name: "Edgewater, Chicago" },
  parentOrganization: { "@type": "EducationalOrganization", name: "Chicago Public Schools", url: "https://www.cps.edu" },
};

export function siteGraph(lang: "en" | "es") {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: "Senn Parents",
        url: BASE,
        logo: `${BASE}/icon-192.png`,
        image: `${BASE}/og-image.png`,
        email: "sennparents@gmail.com",
        description:
          "The community hub for Senn parents: every parent group, event and volunteer ask at Nicholas Senn High School in Chicago, in one place.",
        areaServed: { "@type": "Place", name: "Edgewater, Chicago" },
        about: { "@id": SCHOOL_ID },
      },
      SENN_SCHOOL,
      {
        "@type": "WebSite",
        "@id": SITE_ID,
        url: BASE,
        name: "Senn Parents",
        inLanguage: lang === "es" ? "es-US" : "en-US",
        publisher: { "@id": ORG_ID },
        about: { "@id": SCHOOL_ID },
      },
    ],
  };
}

export default function SiteJsonLd({ lang }: { lang: "en" | "es" }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph(lang)) }}
    />
  );
}
