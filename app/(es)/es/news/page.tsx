import type { Metadata } from "next";
import WithGroups from "@/components/WithGroups";
import NewsPage from "@/components/news/NewsPage";
import { DICTS } from "@/lib/i18n/dict";

export const revalidate = 60;

export const metadata: Metadata = {
  title: DICTS.es.news.meta,
  description: DICTS.es.news.lede,
  alternates: { canonical: "/es/news", languages: { en: "/news" } },
};

export default function Page() {
  return (
    <WithGroups>
      <NewsPage />
    </WithGroups>
  );
}
