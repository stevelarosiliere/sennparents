import type { Metadata } from "next";
import WithGroups from "@/components/WithGroups";
import SubmitEvent from "@/components/events/SubmitEvent";
import { DICTS } from "@/lib/i18n/dict";

export const revalidate = 60;

export const metadata: Metadata = {
  title: DICTS.en.submit.meta,
  description: DICTS.en.submit.lede,
  alternates: { canonical: "/events/submit", languages: { es: "/es/events/submit" } },
};

export default function Page() {
  return (
    <WithGroups>
      <SubmitEvent />
    </WithGroups>
  );
}
