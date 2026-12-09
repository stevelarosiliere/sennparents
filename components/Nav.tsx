"use client";

import Link from "next/link";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import Shield from "./Shield";

export type NavLink = {
  href: string;
  label: string;
  /** Rendered as the green pill call-to-action at the end of the nav */
  pill?: boolean;
};

export default function Nav({
  brandHref = "/",
  links,
  toggleLabel,
  staffLabel,
  switchTo,
}: {
  brandHref?: string;
  links: NavLink[];
  toggleLabel?: string;
  staffLabel?: string;
  /** The same page in the other language. Adds an English/Español link. */
  switchTo?: string;
}) {
  const [open, setOpen] = useState(false);
  const t = useT();

  return (
    <nav>
      <div className="nav-inner">
        <Link href={brandHref} className="nav-mark">
          <Shield />
          <span>Senn Parents</span>
        </Link>
        <button
          className="nav-toggle"
          aria-label={toggleLabel ?? t.nav.menu}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          &#9776;
        </button>
        <ul className={open ? "nav-links open" : "nav-links"}>
          {links.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className={link.pill ? "pill" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
          {switchTo ? (
            <li>
              <Link
                href={switchTo}
                hrefLang={t.nav.otherLang === "English" ? "en" : "es"}
                lang={t.nav.otherLang === "English" ? "en" : "es"}
                onClick={() => setOpen(false)}
              >
                {t.nav.otherLang}
              </Link>
            </li>
          ) : null}
          <li>
            <Link
              href="/login"
              className="staff-login"
              onClick={() => setOpen(false)}
            >
              {staffLabel ?? t.nav.staff}
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
