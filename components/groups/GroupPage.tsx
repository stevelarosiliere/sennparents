"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, usePreloadedQuery, useQuery, type Preloaded } from "convex/react";
import { api } from "@/convex/_generated/api";
import Nav from "@/components/Nav";
import UmbrellaFooter from "@/components/home/UmbrellaFooter";
import EventSheet, { AddToCalendar } from "@/components/events/EventSheet";
import { useGroupTools } from "@/components/GroupsProvider";
import { fmtDate, fmtTime, loc, localePath, useLang, useT } from "@/lib/i18n";
import { placeLine, type SennEvent } from "@/lib/umbrella-data";
import { chicagoToday } from "@/lib/time";
import { errorText } from "@/lib/errors";

const LINK_SECTIONS = ["minutes", "bylaws", "grants", "subcommittees", "kyr", "resources"];

function ContactForm({ group, name }: { group: string; name: string }) {
  const t = useT();
  const send = useMutation(api.contact.send);
  const [from, setFrom] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<
    { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; msg: string }
  >({ kind: "idle" });

  if (state.kind === "sent") {
    return (
      <div className="panel">
        <p className="form-ok">{t.group.sent}</p>
      </div>
    );
  }

  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        e.preventDefault();
        setState({ kind: "sending" });
        try {
          await send({ group, name: from, email, message, website });
          setState({ kind: "sent" });
        } catch (err) {
          setState({ kind: "error", msg: errorText(err) });
        }
      }}
    >
      <label className="f">
        <span className="lbl">{t.home.yourName}</span>
        <input
          type="text"
          required
          autoComplete="name"
          placeholder={t.home.namePh}
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
      </label>
      <label className="f">
        <span className="lbl">{t.home.email}</span>
        <input
          type="email"
          required
          autoComplete="email"
          placeholder={t.home.emailPh}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      {/* Honeypot: hidden from people, filled in by bots */}
      <label className="hp" aria-hidden="true">
        Website
        <input
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </label>
      <label className="f">
        <span className="lbl">{t.group.message}</span>
        <textarea
          rows={4}
          required
          placeholder={t.group.messagePh}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      {state.kind === "error" ? (
        <p className="form-error" role="alert">
          {state.msg}
        </p>
      ) : null}
      <button
        className="btn btn-green"
        style={{ width: "100%" }}
        disabled={state.kind === "sending"}
      >
        {state.kind === "sending" ? t.group.sending : t.group.sendTo(name)}
      </button>
    </form>
  );
}

export default function GroupPage({
  preloadedGroup,
  preloadedLinks,
  preloadedAsks,
}: {
  preloadedGroup: Preloaded<typeof api.groups.bySlug>;
  preloadedLinks: Preloaded<typeof api.groupLinks.listForGroup>;
  preloadedAsks: Preloaded<typeof api.asks.listOpen>;
}) {
  const G = usePreloadedQuery(preloadedGroup);
  const links = usePreloadedQuery(preloadedLinks);
  const asks = usePreloadedQuery(preloadedAsks);
  const t = useT();
  const lang = useLang();
  const tools = useGroupTools();
  const path = (p: string) => localePath(lang, p);
  const mainRef = useRef<HTMLDivElement>(null);
  const subnavRef = useRef<HTMLDivElement>(null);
  const [sheetId, setSheetId] = useState<string | null>(null);

  const today = useMemo(() => chicagoToday(), []);
  const upcoming = useQuery(api.events.listUpcoming, { from: today });
  const news = useQuery(
    api.announcements.listPublishedForGroup,
    G ? { group: G.slug } : "skip",
  );

  const navLinks = [
    { href: path("/#groups"), label: t.nav.groups },
    { href: path("/#volunteer"), label: t.nav.volunteer },
    { href: path("/#calendar"), label: t.nav.events },
    { href: path("/#news"), label: t.nav.news },
    { href: path("/#join"), label: t.nav.join, pill: true },
  ];

  const sections = (G?.sections ?? []).filter((k) => {
    if (!t.sections[k]) return false;
    if (!LINK_SECTIONS.includes(k)) return true;
    return Boolean(G?.intros[k]) || links.some((l) => l.section === k);
  });
  const sectionKey = sections.join(",");

  /* Highlight the section you're actually looking at */
  useEffect(() => {
    const anchors = [
      ...(subnavRef.current?.querySelectorAll("a") ?? []),
    ] as HTMLAnchorElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          anchors.forEach((l) =>
            l.classList.toggle("active", l.getAttribute("href") === `#${e.target.id}`)
          );
        });
      },
      { rootMargin: "-130px 0px -70% 0px" }
    );
    mainRef.current?.querySelectorAll("section").forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [sectionKey]);

  if (G === null) {
    return (
      <>
        <Nav links={navLinks} />
        <main className="auth-page">
          <p className="lede">This group isn&apos;t on the site anymore.</p>
        </main>
        <UmbrellaFooter />
      </>
    );
  }

  const name = loc(lang, G.es, "name", G.name);
  const full = loc(lang, G.es, "full", G.full);
  const gEvents: SennEvent[] = (upcoming ?? []).filter((x) => x.groups.includes(G.slug));
  const gNews = news ?? [];
  const joinHref = path(G.joinable ? `/?join=${G.slug}#join` : "/#join");
  const sheetEvent = sheetId ? gEvents.find((e) => e.id === sheetId) : undefined;

  const linkList = (section: string) => {
    const rows = links.filter((l) => l.section === section);
    const headings = [...new Set(rows.map((l) => l.heading ?? ""))];
    return headings.map((h) => (
      <div key={h || "_"}>
        {h ? <div className="year-head">{loc(lang, rows.find((r) => r.heading === h)?.es, "heading", h)}</div> : null}
        <ul className="doc-list">
          {rows
            .filter((l) => (l.heading ?? "") === h)
            .map((l) => (
              <li key={l._id}>
                {l.url ? (
                  <a href={l.url} target="_blank" rel="noopener">
                    {loc(lang, l.es, "label", l.label)}
                  </a>
                ) : (
                  <strong>{loc(lang, l.es, "label", l.label)}</strong>
                )}
                {l.note ? <span className="meta">{loc(lang, l.es, "note", l.note)}</span> : null}
              </li>
            ))}
        </ul>
      </div>
    ));
  };

  const renderSection = (key: string) => {
    switch (key) {
      case "announcements":
        return gNews.length ? (
          gNews.map((x) => (
            <div className="news-item" key={x.id}>
              <div className="card-date">{fmtDate(x.date, lang)}</div>
              <h3>{loc(lang, x.es, "title", x.title)}</h3>
              <p>{loc(lang, x.es, "body", x.body)}</p>
            </div>
          ))
        ) : (
          <p className="lede">{t.group.noNews}</p>
        );

      case "events":
        return gEvents.length ? (
          <div className="gp-cards">
            {gEvents.map((x) => (
              <article className="gp-card" key={x.id}>
                <div className="card-date">
                  {fmtDate(x.date, lang)} &middot; {fmtTime(x.time, lang)}
                </div>
                <h3>
                  <button type="button" className="gp-card-open" onClick={() => setSheetId(x.id)}>
                    {loc(lang, x.es, "title", x.title)}
                  </button>
                </h3>
                <p>{placeLine(x, lang)}</p>
                <div className="card-foot">
                  <AddToCalendar ev={x} className="link-more" />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="lede">{t.group.noEvents}</p>
        );

      case "about":
        return (
          <div className="two-col">
            <div className="panel">
              <h3>{t.group.whatDoes(name)}</h3>
              <p>{loc(lang, G.es, "blurb", G.blurb)}</p>
              <p style={{ color: "var(--ink-60)", marginTop: "0.75rem" }}>
                <b>{t.group.whoFor}</b> {loc(lang, G.es, "who", G.who)}
              </p>
              <p style={{ color: "var(--ink-60)", marginTop: "0.75rem" }}>{t.group.open}</p>
            </div>
            <div>
              <h3>{t.group.leading}</h3>
              {G.contacts.length ? (
                <div className="people">
                  {G.contacts.map((c, i) => (
                    <div className="person" key={`${c.role}-${i}`}>
                      <div className="role">{loc(lang, G.es, `contact.${i}`, c.role)}</div>
                      <div className="name">{c.name}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="lede">{t.group.noLeaders}</p>
              )}
            </div>
          </div>
        );

      case "efforts":
        return asks.length ? (
          asks.map((x) => (
            <div
              className="need"
              key={x.id}
              style={{ "--src": G.color, marginBottom: "0.85rem" } as React.CSSProperties}
            >
              <div className="need-main">
                <h3>{loc(lang, x.es, "title", x.title)}</h3>
                <p>{loc(lang, x.es, "ask", x.ask)}</p>
              </div>
              <div className="need-by">
                <span>{x.deadline ? t.home.by : " "}</span>
                <b>{x.deadline ? fmtDate(x.deadline, lang) : t.home.ongoing}</b>
              </div>
              <a
                href={x.url ?? "#contact"}
                className="btn btn-quiet"
                {...(x.url?.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
              >
                {loc(lang, x.es, "cta", x.cta)}
              </a>
            </div>
          ))
        ) : (
          <p className="lede">{t.group.noAsks}</p>
        );

      case "contact":
        return (
          <div className="two-col">
            <div>
              <p className="lede">{t.group.contactIntro}</p>
            </div>
            <ContactForm group={G.slug} name={name} />
          </div>
        );

      default: {
        const intro = loc(lang, G.es, `intro.${key}`, G.intros[key]);
        const hasLinks = links.some((l) => l.section === key);
        return (
          <div className="panel">
            {intro ? <p style={{ whiteSpace: "pre-line" }}>{intro}</p> : null}
            {hasLinks ? (
              <div style={intro ? { marginTop: "1rem" } : undefined}>{linkList(key)}</div>
            ) : null}
          </div>
        );
      }
    }
  };

  return (
    <div className="gp" style={{ "--accent": G.color } as React.CSSProperties}>
      <Nav
        links={navLinks}
        brandHref={path("/")}
        switchTo={localePath(lang === "en" ? "es" : "en", `/groups/${G.slug}`)}
      />

      <header
        className="g-hero"
        style={{
          background: `linear-gradient(135deg, ${G.color} 0%, rgba(0,0,0,0.55) 130%)`,
        }}
      >
        <div className="wrap">
          <p className="kicker">
            {G.parent && tools.bySlug.has(G.parent)
              ? t.group.subOf(tools.full(G.parent))
              : t.group.home}
          </p>
          <h1>{full}</h1>
          <p>{loc(lang, G.es, "blurb", G.blurb)}</p>
          <div className="actions">
            <Link href={joinHref} className="btn btn-gold">
              {t.group.joinThis}
            </Link>
            {sections.includes("events") ? (
              <a href="#events" className="btn btn-line">
                {t.group.seeEvents}
              </a>
            ) : null}
          </div>
        </div>
      </header>

      <div className="subnav">
        <div className="subnav-inner" ref={subnavRef}>
          {sections.map((k) => (
            <a key={k} href={`#${k}`}>
              {t.sections[k]}
            </a>
          ))}
          <a href="#join">{t.group.join}</a>
        </div>
      </div>

      <main ref={mainRef}>
        {sections.map((k) => (
          <section id={k} key={k}>
            <div className="wrap">
              <div className="sec-head">
                <div>
                  <div className="rule"></div>
                  <h2>{t.sections[k]}</h2>
                </div>
                {k === "events" ? (
                  <a href={`/calendar.ics?group=${G.slug}`} className="link-more">
                    {t.group.addYourCal} &rarr;
                  </a>
                ) : null}
              </div>
              {renderSection(k)}
            </div>
          </section>
        ))}

        <section className="join-strip" id="join">
          <div className="wrap">
            <p className="eyebrow">{t.group.joinEyebrow}</p>
            <h2>{t.group.joinX(name)}</h2>
            <p>
              {t.group.joinBody}
              {G.joinable ? t.group.joinBodyYes : t.group.joinBodyNo}
            </p>
            <Link href={joinHref} className="btn btn-gold">
              {t.group.goSignup}
            </Link>
          </div>
        </section>
      </main>

      <UmbrellaFooter />
      <EventSheet ev={sheetEvent} onClose={() => setSheetId(null)} />
    </div>
  );
}
