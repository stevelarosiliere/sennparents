"use client";

import Link from "next/link";
import { useGroups } from "@/components/GroupsProvider";
import { loc, localePath, useLang, useT } from "@/lib/i18n";

export default function UmbrellaFooter() {
  const groups = useGroups() ?? [];
  const lang = useLang();
  const t = useT();
  const path = (p: string) => localePath(lang, p);

  return (
    <footer>
      <div className="wrap">
        <div className="foot-top">
          <div>
            <strong>Nicholas Senn High School</strong>
            5900 N. Glenwood Ave, Chicago IL 60660
            <br />
            <a href="mailto:sennparents@gmail.com">sennparents@gmail.com</a>
          </div>
          <div className="foot-links">
            {groups.map((g) => (
              <Link key={g.slug} href={path(`/groups/${g.slug}`)}>
                {loc(lang, g.es, "name", g.name)}
              </Link>
            ))}
            <Link href={path("/#calendar")}>{t.footer.events}</Link>
            <Link href={path("/events/submit")}>{t.footer.submit}</Link>
            <Link href={path("/senn-high-school")}>{t.footer.about}</Link>
            <Link href={path("/#join")}>{t.footer.join}</Link>
          </div>
        </div>
        {t.footer.auto ? (
          <p className="foot-auto">{t.footer.auto}</p>
        ) : null}
        <div className="foot-bot">
          <span>&copy; 2026 Senn Parents</span>
          <a
            className="runs-on"
            href="https://empactos.com"
            target="_blank"
            rel="noopener"
            aria-label="Runs on EMPACT"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/runs-on-empact-white.svg" alt="Runs on EMPACT" />
          </a>
        </div>
      </div>
    </footer>
  );
}
