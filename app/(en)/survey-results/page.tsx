import type { Metadata } from "next";
import WithGroups from "@/components/WithGroups";
import SurveyResults from "@/components/survey/SurveyResults";

export const revalidate = 60;

const DESCRIPTION =
  "68 Senn families answered the 2026-27 PAC Family Interest Survey. Top asks: college and career planning, and student mental health.";

export const metadata: Metadata = {
  title: "Survey Results 2026-27 | Senn Parents",
  description: DESCRIPTION,
  alternates: { canonical: "/survey-results", languages: { es: "/es/survey-results" } },
  openGraph: {
    title: "What 68 Senn families told us",
    description: DESCRIPTION,
    url: "https://sennparents.com/survey-results",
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
