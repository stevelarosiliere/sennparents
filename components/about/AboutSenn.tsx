"use client";

import Link from "next/link";
import Nav from "@/components/Nav";
import UmbrellaFooter from "@/components/home/UmbrellaFooter";
import { localePath, useLang, useT } from "@/lib/i18n";
import { ABOUT, SRC } from "./content";

export default function AboutSenn() {
  const lang = useLang();
  const t = useT();
  const c = ABOUT[lang];
  const path = (p: string) => localePath(lang, p);
  const used = Array.from(new Set(c.sections.flatMap((s) => s.src)));

  return (
    <>
      <style>{`
        .as-hero { padding: 2.5rem 0 1rem; }
        .as-hero h1 { font-size: clamp(2rem, 4.4vw, 3.1rem); line-height: 1.08; margin: 0.4rem 0 1rem; max-width: 22ch; }
        .as-answer { font-size: 1.15rem; font-weight: 600; max-width: 68ch; line-height: 1.55; }
        .as-asof { color: var(--ink-60); font-size: 0.85rem; margin-top: 0.75rem; }
        .as-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 2rem 0 1rem; }
        .as-stat { background: var(--green); color: var(--white); border-radius: var(--r); padding: 1.3rem 1.2rem; }
        .as-stat b { display: block; font-size: clamp(1.6rem, 3.4vw, 2.4rem); font-weight: 900; color: var(--gold); line-height: 1.05; }
        .as-stat span { display: block; margin-top: 0.45rem; font-size: 0.92rem; opacity: 0.92; }
        .as-toc { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1.5rem 0 0.5rem; }
        .as-toc a { font-size: 0.9rem; padding: 0.35rem 0.8rem; border-radius: 99px; background: var(--green-soft); color: var(--green); text-decoration: none; font-weight: 600; }
        section.as-sec { padding: 2.5rem 0 0; max-width: 72ch; scroll-margin-top: 90px; }
        .as-sec h2 { font-size: clamp(1.5rem, 3vw, 2rem); margin-bottom: 0.75rem; }
        .as-sec p { margin-bottom: 0.9rem; font-size: 1.05rem; }
        .as-src { font-size: 0.82rem; color: var(--ink-60); }
        .as-src a { color: var(--ink-60); }
        section.as-parents { margin-top: 3rem; background: var(--gold-soft); border-radius: var(--r-lg); padding: 2rem; }
        .as-parents p { max-width: 70ch; margin: 0.6rem 0 1.2rem; }
        .as-links { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .as-links a { font-weight: 700; color: var(--green); }
        section.as-faq { padding: 0; margin-top: 3rem; max-width: 78ch; }
        .as-faq details { border-bottom: 1px solid var(--line); padding: 1rem 0; }
        .as-faq summary { font-weight: 700; font-size: 1.08rem; cursor: pointer; }
        .as-faq details p { margin-top: 0.6rem; color: var(--ink-60); }
        section.as-sources { padding: 0; margin: 3rem 0 1rem; }
        .as-sources ol { padding-left: 1.2rem; font-size: 0.9rem; color: var(--ink-60); }
        .as-sources a { color: var(--green); word-break: break-word; }
        .as-cta { margin: 1.5rem 0 4rem; color: var(--ink-60); }
        @media (max-width: 800px) { .as-stats { grid-template-columns: 1fr 1fr; } }
      `}</style>
      <Nav
        links={[
          { href: path("/#groups"), label: t.nav.groups },
          { href: path("/#calendar"), label: t.nav.events },
          { href: path("/#join"), label: t.nav.join, pill: true },
        ]}
        brandHref={path("/")}
        switchTo={localePath(lang === "en" ? "es" : "en", "/senn-high-school")}
      />
      <main>
        <div className="wrap">
          <nav aria-label="Breadcrumb" style={{ position: "static", padding: "1rem 0 0", background: "none" }}>
            <Link href={path("/")} style={{ color: "var(--ink-60)", fontSize: "0.88rem" }}>Senn Parents</Link>
            <span style={{ color: "var(--ink-40)", fontSize: "0.88rem" }}> / {c.eyebrow}</span>
          </nav>
          <header className="as-hero">
            <p className="eyebrow">{c.eyebrow}</p>
            <h1>{c.h1}</h1>
            <p className="as-answer">{c.answer}</p>
            <p className="as-asof">{c.asOf}</p>
          </header>

          <div className="as-stats">
            {c.stats.map(([n, l]) => (
              <div key={l} className="as-stat"><b>{n}</b><span>{l}</span></div>
            ))}
          </div>

          <div className="as-toc">
            {c.sections.map((s) => (
              <a key={s.id} href={`#${s.id}`}>{s.h}</a>
            ))}
          </div>

          {c.sections.map((s) => (
            <section key={s.id} id={s.id} className="as-sec">
              <h2>{s.h}</h2>
              {s.p.map((x, i) => <p key={i}>{x}</p>)}
              <p className="as-src">
                {c.srcWord}:{" "}
                {s.src.map((k, i) => (
                  <span key={k}>
                    {i > 0 ? " · " : ""}
                    <a href={SRC[k]} target="_blank" rel="noopener">{c.sourceLabels[k]}</a>
                  </span>
                ))}
              </p>
            </section>
          ))}

          <section className="as-parents">
            <h2>{c.parentsH}</h2>
            <p>{c.parentsP}</p>
            <div className="as-links">
              {c.links.map(([href, label]) => (
                <Link key={href} href={path(href)}>{label} &rarr;</Link>
              ))}
            </div>
          </section>

          <section className="as-faq">
            <h2>{c.faqH}</h2>
            {c.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </section>

          <section className="as-sources">
            <h2 style={{ fontSize: "1.3rem" }}>{c.sourcesH}</h2>
            <ol>
              {used.map((k) => (
                <li key={k}><a href={SRC[k]} target="_blank" rel="noopener">{c.sourceLabels[k]}</a></li>
              ))}
            </ol>
          </section>
          <p className="as-cta">{c.cta}</p>
        </div>
      </main>
      <UmbrellaFooter />
    </>
  );
}
