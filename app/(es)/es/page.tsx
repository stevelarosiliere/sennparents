import type { Metadata } from "next";
import HomeServer from "@/components/home/HomeServer";

// Group, ask, and donor edits show up within a minute
export const revalidate = 60;

const DESCRIPTION =
  "Todos los grupos de padres de la Escuela Secundaria Nicholas Senn en un solo lugar, con un solo formulario para unirse a cualquiera.";

export const metadata: Metadata = {
  title: "Senn Parents | Todos los grupos de padres de Senn en un solo lugar",
  description: DESCRIPTION,
  keywords:
    "Senn High School, Consejo Asesor de Padres, CAP, LSC, BAC, Amigos de Senn, Título I, Chicago, Rogers Park, Edgewater, participación de padres, CPS, Nicholas Senn",
  openGraph: {
    title: "Senn Parents",
    description: DESCRIPTION,
    type: "website",
    url: "https://sennparents.com/es",
    locale: "es_US",
    images: ["/Brand-Assets/Logo/senn-parents-final.jpg"],
  },
  alternates: { languages: { en: "/" } },
  twitter: {
    card: "summary_large_image",
    title: "Senn Parents",
    description: DESCRIPTION,
    images: ["/Brand-Assets/Logo/senn-parents-final.jpg"],
  },
};

export default function EsHomePage() {
  return <HomeServer />;
}
