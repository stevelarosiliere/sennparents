import type { Metadata } from "next";
import WithGroups from "@/components/WithGroups";
import SurveyResults from "@/components/survey/SurveyResults";

export const revalidate = 60;

const DESCRIPTION =
  "68 familias de Senn respondieron la Encuesta de Intereses Familiares del CAP 2026-27. Lo más pedido: universidad y carrera, y salud mental estudiantil.";

export const metadata: Metadata = {
  title: "Resultados de la Encuesta 2026-27 | Senn Parents",
  description: DESCRIPTION,
  alternates: { canonical: "/es/survey-results", languages: { en: "/survey-results" } },
  openGraph: {
    title: "Lo que nos dijeron 68 familias de Senn",
    description: DESCRIPTION,
    url: "https://sennparents.com/es/survey-results",
    locale: "es_US",
    images: ["/og-survey-results.png"],
  },
  twitter: { card: "summary_large_image", images: ["/og-survey-results.png"] },
};

export default function Page() {
  return (
    <WithGroups>
      <SurveyResults />
    </WithGroups>
  );
}
