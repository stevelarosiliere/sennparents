import type { Metadata } from "next";
import Nav from "@/components/Nav";
import UmbrellaFooter from "@/components/home/UmbrellaFooter";
import Preferences from "@/components/Preferences";
import WithGroups from "@/components/WithGroups";

export const metadata: Metadata = {
  title: "Sus listas de correo | Senn Parents",
  robots: { index: false },
};

const navLinks = [
  { href: "/es#groups", label: "Grupos" },
  { href: "/es#calendar", label: "Eventos" },
  { href: "/es#join", label: "Únase", pill: true },
];

export default async function PreferenciasPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; action?: string }>;
}) {
  const { token, action } = await searchParams;
  const q = token ? `?token=${encodeURIComponent(token)}` : "";
  return (
    <WithGroups>
      <Nav links={navLinks} brandHref="/es" switchTo={`/preferences${q}`} />
      <main className="auth-page">
        <Preferences token={token ?? ""} unsubscribe={action === "unsubscribe"} />
      </main>
      <UmbrellaFooter />
    </WithGroups>
  );
}
