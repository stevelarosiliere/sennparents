"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Nav from "@/components/Nav";
import UmbrellaFooter from "@/components/home/UmbrellaFooter";
import { useGroupTools } from "@/components/GroupsProvider";
import { fmtDate, loc, localePath, useLang, useT } from "@/lib/i18n";

/** Every published announcement, newest first. /news and /es/news. */
export default function NewsPage() {
  const t = useT();
  const lang = useLang();
  const tools = useGroupTools();
  const news = useQuery(api.announcements.listRecent, { limit: 50 });
  const path = (p: string) => localePath(lang, p);

  return (
    <>
      <Nav
        links={[
          { href: path("/#groups"), label: t.nav.groups },
          { href: path("/#calendar"), label: t.nav.events },
          { href: path("/#join"), label: t.nav.join, pill: true },
        ]}
        brandHref={path("/")}
        switchTo={localePath(lang === "en" ? "es" : "en", "/news")}
      />
      <main>
        <section id="news">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <p className="eyebrow">{t.home.newsTitle}</p>
                <h1 className="page-title">{t.news.title}</h1>
                <p className="lede">{t.news.lede}</p>
              </div>
            </div>
            <div className="notices">
              {news === undefined ? <p className="lede">…</p> : null}
              {news !== undefined && news.length === 0 ? (
                <p className="lede">{t.home.noNews}</p>
              ) : null}
              {(news ?? []).map((x) => (
                <article
                  key={x.id}
                  className="notice"
                  style={{ "--src": tools.color(x.group) } as React.CSSProperties}
                >
                  <span className="who">
                    <span className="dot"></span>
                    {tools.name(x.group)}
                  </span>
                  <span className="when">{fmtDate(x.date, lang)}</span>
                  <h3>{loc(lang, x.es, "title", x.title)}</h3>
                  <p>{loc(lang, x.es, "body", x.body)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <UmbrellaFooter />
    </>
  );
}
