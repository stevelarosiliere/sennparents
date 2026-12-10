import type { Metadata } from "next";
import HomeServer from "@/components/home/HomeServer";

// Group, ask, and donor edits show up within a minute
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Senn Parents | The community hub for Senn High School parents, Edgewater Chicago",
  description:
    "Senn Parents is the community hub for Senn parents: every parent group, event and volunteer ask at Nicholas Senn High School in Chicago's Edgewater neighborhood, in one place.",
  keywords:
    "Senn High School, Parent Advisory Council, PAC, LSC, BAC, Friends of Senn, Title I, Chicago, Rogers Park, Edgewater, parent engagement, CPS, Nicholas Senn",
  openGraph: {
    title: "Senn Parents: the community hub for Senn parents",
    description:
      "Senn Parents is the community hub for Senn parents: every parent group, event and volunteer ask at Nicholas Senn High School in Chicago's Edgewater neighborhood, in one place.",
    type: "website",
    url: "https://sennparents.com",
    images: ["/og-image.png"],
  },
  alternates: { canonical: "/", languages: { es: "/es" } },
  twitter: {
    card: "summary_large_image",
    title: "Senn Parents: the community hub for Senn parents",
    description:
      "Senn Parents is the community hub for Senn parents: every parent group, event and volunteer ask at Nicholas Senn High School in Chicago's Edgewater neighborhood, in one place.",
    images: ["/og-image.png"],
  },
};

export default function HomePage() {
  return <HomeServer />;
}
