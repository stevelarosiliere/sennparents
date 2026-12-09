import type { Metadata } from "next";
import Nav from "@/components/Nav";
import UmbrellaFooter from "@/components/home/UmbrellaFooter";
import Preferences from "@/components/Preferences";
import WithGroups from "@/components/WithGroups";

export const metadata: Metadata = {
  title: "Your email lists | Senn Parents",
  robots: { index: false },
};

const navLinks = [
  { href: "/#groups", label: "Groups" },
  { href: "/#calendar", label: "Events" },
  { href: "/#join", label: "Join", pill: true },
];

export default async function PreferencesPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; action?: string }>;
}) {
  const { token, action } = await searchParams;
  const q = token ? `?token=${encodeURIComponent(token)}` : "";
  return (
    <WithGroups>
      <Nav links={navLinks} switchTo={`/es/preferences${q}`} />
      <main className="auth-page">
        <Preferences token={token ?? ""} unsubscribe={action === "unsubscribe"} />
      </main>
      <UmbrellaFooter />
    </WithGroups>
  );
}
