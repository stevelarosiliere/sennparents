import type { Metadata } from "next";
import WithGroups from "@/components/WithGroups";
import AboutSenn from "@/components/about/AboutSenn";
import AboutJsonLd from "@/components/about/AboutJsonLd";

export const revalidate = 3600;

const TITLE = "Escuela Secundaria Senn, Chicago: IB y programa magnet de artes en Edgewater";
const DESCRIPTION = "La Escuela Secundaria Nicholas Senn es una escuela del Mundo IB de CPS con un programa magnet de Bellas Artes en Edgewater, en el norte de Chicago. Programas, resultados y cómo solicitar.";

export const metadata: Metadata = {
  title: `${TITLE} | Senn Parents`,
  description: DESCRIPTION,
  alternates: { canonical: "/es/senn-high-school", languages: { en: "/senn-high-school" } },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://sennparents.com/es/senn-high-school",
    type: "article",
    images: ["/og-image.png"],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og-image.png"] },
};

export default function Page() {
  return (
    <WithGroups>
      <AboutJsonLd lang="es" />
      <AboutSenn />
    </WithGroups>
  );
}
