import type { Metadata } from "next";
import WithGroups from "@/components/WithGroups";
import AboutSenn from "@/components/about/AboutSenn";
import AboutJsonLd from "@/components/about/AboutJsonLd";

export const revalidate = 3600;

const TITLE = "Senn High School Chicago: IB World School and Arts Magnet in Edgewater";
const DESCRIPTION = "Nicholas Senn High School is a Chicago Public Schools IB World School with a Fine and Performing Arts magnet in Edgewater, on the north side. Programs, results and how to apply.";

export const metadata: Metadata = {
  title: `${TITLE} | Senn Parents`,
  description: DESCRIPTION,
  alternates: { canonical: "/senn-high-school", languages: { es: "/es/senn-high-school" } },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://sennparents.com/senn-high-school",
    type: "article",
    images: ["/og-image.png"],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og-image.png"] },
};

export default function Page() {
  return (
    <WithGroups>
      <AboutJsonLd lang="en" />
      <AboutSenn />
    </WithGroups>
  );
}
