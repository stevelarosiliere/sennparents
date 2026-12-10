import type { Metadata } from "next";
import WithGroups from "@/components/WithGroups";
import SubmitEvent from "@/components/events/SubmitEvent";
import { DICTS } from "@/lib/i18n/dict";

export const revalidate = 60;

export const metadata: Metadata = {
  title: DICTS.es.submit.meta,
  description: DICTS.es.submit.lede,
  alternates: { canonical: "/es/events/submit", languages: { en: "/events/submit" } },
};

export default function Page() {
  return (
    <WithGroups>
      <SubmitEvent />
    </WithGroups>
  );
}
