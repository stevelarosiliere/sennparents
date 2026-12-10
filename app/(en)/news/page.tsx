import type { Metadata } from "next";
import WithGroups from "@/components/WithGroups";
import NewsPage from "@/components/news/NewsPage";
import { DICTS } from "@/lib/i18n/dict";

export const revalidate = 60;

export const metadata: Metadata = {
  title: DICTS.en.news.meta,
  description: DICTS.en.news.lede,
  alternates: { canonical: "/news", languages: { es: "/es/news" } },
};

export default function Page() {
  return (
    <WithGroups>
      <NewsPage />
    </WithGroups>
  );
}
