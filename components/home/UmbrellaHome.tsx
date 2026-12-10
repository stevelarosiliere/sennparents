"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, usePreloadedQuery, useQuery, type Preloaded } from "convex/react";
import { api } from "@/convex/_generated/api";
import Nav from "@/components/Nav";
import Shield from "@/components/Shield";
import UmbrellaFooter from "@/components/home/UmbrellaFooter";
import EventSheet from "@/components/events/EventSheet";
import { useGroupTools, useGroups } from "@/components/GroupsProvider";
import {
  fmtDate,
  fmtTime,
  loc,
  localePath,
  useLang,
  useT,
} from "@/lib/i18n";
import { monthShort } from "@/lib/i18n/format";
import {
  TAG_COLORS,
  TIER_SLUGS,
  openSlots,
  placeLine,
  type SennEvent,
} from "@/lib/umbrella-data";
import { chicagoToday, loadMyGroups, saveMyGroups } from "@/lib/time";
import { errorText } from "@/lib/errors";

type Language = "en" | "es" | "other";

export default function UmbrellaHome({
  preloadedAsks,
  preloadedDonors,
}: {
  preloadedAsks: Preloaded<typeof api.asks.listOpen>;
  preloadedDonors: Preloaded<typeof api.donors.listVisible>;
}) {
  const t = useT();
  const lang = useLang();
  const path = (p: string) => localePath(lang, p);
  const groups = useGroups() ?? [];
  const tools = useGroupTools();
  const asks = usePreloadedQuery(preloadedAsks);
  const donors = usePreloadedQuery(preloadedDonors);

  const [picked, setPicked] = useState<string[]>([]);
  const [filter, setFilter] = useState("all");
  const [myGroups, setMyGroups] = useState<string[]>([]);
  const [sheetId, setSheetId] = useState<string | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => chicagoToday(), []);
  const upcoming = useQuery(api.events.listUpcoming, { from: today });
  const news = useQuery(api.announcements.listRecent, { limit: 6 });
  const EVENTS: SennEvent[] = upcoming ?? [];

  const subscribe = useMutation(api.subscribers.subscribe);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [grade, setGrade] = useState("");
  const [language, setLanguage] = useState<Language>(lang);
  const [joinState, setJoinState] = useState<
    { kind: "idle" } | { kind: "sending" } | { kind: "done" } | { kind: "error"; msg: string }
  >({ kind: "idle" });

  const sheetEvent = sheetId ? EVENTS.find((e) => e.id === sheetId) : undefined;

  const navLinks = [
    { href: "#groups", label: t.nav.groups },
    { href: "#volunteer", label: t.nav.volunteer },
    { href: "#calendar", label: t.nav.events },
    { href: "#news", label: t.nav.news },
    { href: "#join", label: t.nav.join, pill: true },
  ];

  const filterDefs = [
    { key: "all", label: t.home.everything, color: null as string | null },
    ...Object.entries(TAG_COLORS).map(([k, color]) => ({
      key: `tag:${k}`,
      label: t.tags[k],
      color: color as string | null,
    })),
    ...groups.map((g) => ({
      key: `group:${g.slug}`,
      label: loc(lang, g.es, "name", g.name),
      color: g.color as string | null,
    })),
  ];

  /* Parents who joined from this browser see their groups' events first */
  useEffect(() => {
    const mine = loadMyGroups();
    if (mine.length) {
      setMyGroups(mine);
      setFilter("mine");
    }
  }, []);

  /* Group pages link here as /?join=<slug>#join, prechecked for that group */
  const joinableSlugs = groups.filter((g) => g.joinable).map((g) => g.slug).join(",");
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("join");
    if (slug && joinableSlugs.split(",").includes(slug)) {
      setPicked((p) => (p.includes(slug) ? p : [...p, slug]));
    }
  }, [joinableSlugs]);

  const togglePicked = (slug: string) =>
    setPicked((p) =>
      p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]
    );

  const slide = (dir: number) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(".upcard");
    if (!card) return;
    track.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: "smooth" });
  };

  const submitJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!picked.length) {
      setJoinState({ kind: "error", msg: t.home.chooseOne });
      return;
    }
    setJoinState({ kind: "sending" });
    try {
      await subscribe({
        name,
        email,
        grade: grade || undefined,
        language,
        groups: picked,
      });
      const mine = [...new Set([...myGroups, ...picked])];
      saveMyGroups(mine);
      setMyGroups(mine);
      setFilter("mine");
      setJoinState({ kind: "done" });
    } catch (err) {
      setJoinState({ kind: "error", msg: errorText(err) });
    }
  };

  const matches = (ev: SennEvent) => {
    if (filter === "all") return true;
    if (filter === "mine") return ev.groups.some((g) => myGroups.includes(g));
    const [kind, val] = filter.split(":");
    return kind === "tag" ? ev.tags.includes(val) : ev.groups.includes(val);
  };
  const calRows = EVENTS.filter(matches);
  const pickedNames = picked.map((s) => tools.name(s)).join(", ");
  const tagPills = (ev: SennEvent) =>
    ev.tags.map((tag) => (
      <span key={tag} className="tag-pill">
        {t.tags[tag] ?? tag}
      </span>
    ));

  return (
    <>
      <Nav links={navLinks} brandHref="#top" switchTo={lang === "en" ? "/es" : "/"} />

      {/* Thin group rail, mobile */}
      <div className="rail">
        <div className="rail-scroll">
          {groups.map((g) => (
            <a key={g.slug} href={`#g-${g.slug}`}>
              <span className="dot" style={{ background: g.color }}></span>
              {loc(lang, g.es, "name", g.name)}
            </a>
          ))}
        </div>
      </div>

      {/* Hero */}
      <header className="hero" id="top">
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
        >
          <source
            src="https://d3id26kdqbehod.cloudfront.net/NICSHS/2025/11/18/FZj47wpVlGiXWQNp4yVTVFyh8ueE90fgdgpzn2tHVk4D5eRFByiktvlLYHCJ/Senn+Broll_Drone_Exterior-480p.mp4"
            type="video/mp4"
          />
        </video>
        <div className="hero-veil"></div>
        <div className="wrap hero-grid">
          <div className="hero-inner">
            <Shield
              className="hero-shield"
              outer="#D4A017"
              inner="#1B5E20"
              letter="#D4A017"
            />
            <h1>Senn Parents</h1>
            <p className="tagline">{t.home.tagline}</p>
            <p className="hero-sub">{t.home.sub}</p>
            <div className="hero-actions">
              <a href="#join" className="btn btn-gold">
                {t.home.joinCta} <span className="arrow">&rarr;</span>
              </a>
              <Link href={t.home.surveyHref} className="btn btn-line">
                {t.home.survey}
              </Link>
            </div>
            <p style={{ marginTop: "1.25rem" }}>
              <Link href={localePath(lang, "/senn-high-school")} style={{ color: "var(--white)", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: "3px" }}>
                {t.home.newToSenn} &rarr;
              </Link>
            </p>
            <p style={{ marginTop: "1rem" }}>
              <span className="translate">
                <span aria-hidden="true">&#127760;</span>
                <Link href={lang === "en" ? "/es" : "/"} lang={lang === "en" ? "es" : "en"}>
                  {lang === "en" ? "Ver en español" : "View in English"}
                </Link>
              </span>
            </p>
          </div>

          <aside className="next-up next-up--carousel">
            <p className="eyebrow" style={{ marginBottom: "0.75rem" }}>
              {t.home.nextUp}
            </p>
            <div className="upnext">
              <div className="upnext-track" ref={trackRef}>
                {upcoming !== undefined && EVENTS.length === 0 ? (
                  <div className="upcard">
                    <h3>{t.home.nothingYet}</h3>
                    <p className="where">{t.home.nothingYetSub}</p>
                  </div>
                ) : null}
                {EVENTS.slice(0, 5).map((ev) => (
                  <button
                    key={ev.id}
                    className="upcard"
                    style={{ "--src": tools.color(ev.groups[0]) } as React.CSSProperties}
                    onClick={() => setSheetId(ev.id)}
                  >
                    <div className="when-big">
                      <b>{Number(ev.date.slice(8))}</b>
                      <span>{monthShort(ev.date, lang)}</span>
                    </div>
                    <h3>{loc(lang, ev.es, "title", ev.title)}</h3>
                    <p className="where">
                      {fmtTime(ev.time, lang)} &middot; {placeLine(ev, lang)}
                    </p>
                    <div className="tags">{tagPills(ev)}</div>
                  </button>
                ))}
              </div>
              <div className="upnext-nav">
                <button type="button" aria-label={t.home.prev} onClick={() => slide(-1)}>
                  &larr;
                </button>
                <button type="button" aria-label={t.home.next} onClick={() => slide(1)}>
                  &rarr;
                </button>
              </div>
            </div>
          </aside>
        </div>
      </header>

      {/* Groups, in tiers */}
      <section id="groups">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{t.home.groupsEyebrow}</p>
              <h2>{t.home.groupsTitle}</h2>
              <p className="lede">
                {t.home.groupsLedeA} <b>{t.home.addMeBold}</b> {t.home.groupsLedeB}
              </p>
            </div>
          </div>
          {TIER_SLUGS.map((tier) => {
            const gs = tools.inTier(tier);
            if (!gs.length) return null;
            const tierText = t.tiers[tier];
            return (
              <div className="tier" key={tier}>
                <div className="tier-head">
                  <h3>{tierText.name}</h3>
                  <p>{tierText.blurb}</p>
                </div>
                <div className="ways">
                  {gs.map((g) => (
                    <div
                      key={g.slug}
                      className={g.joinable ? "way" : "way way--info"}
                      id={`g-${g.slug}`}
                      style={{ "--dest": g.color } as React.CSSProperties}
                    >
                      <span className="way-tag">
                        {g.parent && tools.bySlug.has(g.parent)
                          ? t.home.partOf(tools.full(g.parent))
                          : tierText.name}
                      </span>
                      <h3>{loc(lang, g.es, "full", g.full)}</h3>
                      <p>{loc(lang, g.es, "blurb", g.blurb)}</p>
                      <div className="way-who">{loc(lang, g.es, "who", g.who)}</div>
                      <div className="way-foot">
                        <Link href={path(`/groups/${g.slug}`)} className="way-go">
                          {t.home.openPage} <span className="arrow">&rarr;</span>
                        </Link>
                        {g.joinable ? (
                          <button
                            className="way-add"
                            aria-pressed={picked.includes(g.slug)}
                            onClick={() => togglePicked(g.slug)}
                          >
                            {picked.includes(g.slug) ? t.home.added : t.home.addMe}
                          </button>
                        ) : (
                          <span className="way-note">
                            {loc(lang, g.es, "infoNote", g.infoNote)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Immediate asks */}
      <section id="volunteer" style={{ background: "var(--white)" }}>
        <div className="wrap">
          <div className="needs">
            <div className="sec-head">
              <div>
                <p className="eyebrow" style={{ color: "var(--green-mid)" }}>
                  {t.home.asksEyebrow}
                </p>
                <h2>{t.home.asksTitle}</h2>
                <p className="lede">{t.home.asksLede}</p>
              </div>
            </div>
            {asks.length === 0 ? <p className="lede">{t.home.asksNone}</p> : null}
            <div className="need-grid">
              {asks
                .filter((x) => tools.bySlug.has(x.group))
                .map((x) => (
                  <div
                    key={x.id}
                    className="need"
                    style={{ "--src": tools.color(x.group) } as React.CSSProperties}
                  >
                    <div className="need-main">
                      <span className="who">{tools.name(x.group)}</span>
                      <h3>{loc(lang, x.es, "title", x.title)}</h3>
                      <p>{loc(lang, x.es, "ask", x.ask)}</p>
                    </div>
                    <div className="need-by">
                      <span>{x.deadline ? t.home.by : " "}</span>
                      <b>{x.deadline ? fmtDate(x.deadline, lang) : t.home.ongoing}</b>
                    </div>
                    <a
                      href={x.url ?? path(`/groups/${x.group}#contact`)}
                      className="btn btn-quiet"
                      {...(x.url?.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
                    >
                      {loc(lang, x.es, "cta", x.cta)}
                    </a>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Join */}
      <section id="join">
        <div className="wrap">
          <div className="join">
            <div className="join-grid">
              <div className="join-copy">
                <p className="eyebrow">{t.home.joinEyebrow}</p>
                <h2>{t.home.joinTitle}</h2>
                <p>{t.home.joinP1}</p>
                <p>{t.home.joinP2}</p>
              </div>

              {joinState.kind === "done" ? (
                <div className="join-card">
                  <div className="picked">{t.home.onList}</div>
                  <h3 style={{ marginBottom: "0.5rem" }}>
                    {t.home.thanks(name.split(" ")[0])}
                  </h3>
                  <p style={{ color: "var(--ink-60)" }}>{t.home.doneBody(pickedNames)}</p>
                  <button
                    type="button"
                    className="btn btn-quiet"
                    style={{ marginTop: "1.25rem" }}
                    onClick={() => setJoinState({ kind: "idle" })}
                  >
                    {t.home.addMore}
                  </button>
                </div>
              ) : (
                <form className="join-card" onSubmit={submitJoin}>
                  <div className="picked">
                    {picked.length ? t.home.youllHear(pickedNames) : t.home.noneYet}
                  </div>

                  <span className="lbl">{t.home.hearFrom}</span>
                  <div className="chips">
                    {tools.joinable().map((g) => (
                      <label className="chip" key={g.slug}>
                        <input
                          type="checkbox"
                          value={g.slug}
                          checked={picked.includes(g.slug)}
                          onChange={() => togglePicked(g.slug)}
                        />
                        {loc(lang, g.es, "name", g.name)}
                      </label>
                    ))}
                  </div>

                  <div className="f-row">
                    <label className="f">
                      <span className="lbl">{t.home.yourName}</span>
                      <input
                        type="text"
                        placeholder={t.home.namePh}
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>
                    <label className="f">
                      <span className="lbl">{t.home.email}</span>
                      <input
                        type="email"
                        placeholder={t.home.emailPh}
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </label>
                  </div>
                  <div className="f-row">
                    <label className="f">
                      <span className="lbl">{t.home.grade}</span>
                      <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                        <option value="">{t.home.select}</option>
                        {t.home.grades.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="f">
                      <span className="lbl">{t.home.language2}</span>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as Language)}
                      >
                        <option value="en">English</option>
                        <option value="es">Español</option>
                        <option value="other">{t.home.other}</option>
                      </select>
                    </label>
                  </div>
                  {joinState.kind === "error" ? (
                    <p className="form-error" role="alert">
                      {joinState.msg}
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    className="btn btn-green"
                    style={{ width: "100%", justifyContent: "center" }}
                    disabled={joinState.kind === "sending"}
                  >
                    {joinState.kind === "sending" ? t.home.signingUp : t.home.signMeUp}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Events */}
      <section id="calendar" style={{ background: "var(--white)" }}>
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{t.home.calEyebrow}</p>
              <h2>{t.home.calTitle}</h2>
              <p className="lede">{t.home.calLede}</p>
            </div>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <Link href={path("/events/submit")} className="btn btn-quiet">
                {t.home.submitEvent}
              </Link>
              <a href="/calendar.ics" className="btn btn-quiet">
                {t.home.subscribe} &rarr;
              </a>
            </div>
          </div>
          <div className="filters">
            {(myGroups.length
              ? [{ key: "mine", label: t.home.mine, color: null }, ...filterDefs]
              : filterDefs
            ).map((f) => (
              <button
                key={f.key}
                className="filter"
                aria-pressed={f.key === filter}
                onClick={() => setFilter(f.key)}
              >
                {f.color ? <span className="dot" style={{ background: f.color }}></span> : null}
                {f.label}
              </button>
            ))}
          </div>
          <div>
            {calRows.length ? (
              calRows.map((ev) => {
                const open = openSlots(ev);
                return (
                  <button
                    key={ev.id}
                    className="ev"
                    style={{ "--src": tools.color(ev.groups[0]) } as React.CSSProperties}
                    onClick={() => setSheetId(ev.id)}
                  >
                    <div className="ev-when">
                      <b>{Number(ev.date.slice(8))}</b>
                      <span>{monthShort(ev.date, lang)}</span>
                    </div>
                    <div className="ev-what">
                      <h3>{loc(lang, ev.es, "title", ev.title)}</h3>
                      <div className="ev-meta">
                        {ev.groups.map((g) => (
                          <span className="who" key={g}>
                            <span className="dot" style={{ background: tools.color(g) }}></span>
                            {tools.name(g)}
                          </span>
                        ))}
                        <span>{fmtTime(ev.time, lang)}</span>
                        <span>{placeLine(ev, lang)}</span>
                        {open ? <span className="ev-open">{t.home.slotsOpen(open)}</span> : null}
                      </div>
                      <div className="tags" style={{ marginTop: "0.5rem" }}>
                        {tagPills(ev)}
                      </div>
                    </div>
                    <span className="ev-go">&rarr;</span>
                  </button>
                );
              })
            ) : upcoming === undefined ? (
              <p className="lede">{t.home.loadingCal}</p>
            ) : (
              <p className="lede">{t.home.emptyFilter}</p>
            )}
          </div>
        </div>
      </section>

      {/* News */}
      <section id="news">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <p className="eyebrow">{t.home.newsEyebrow}</p>
              <h2>{t.home.newsTitle}</h2>
              <p className="lede">{t.home.newsLede}</p>
            </div>
            <Link href={path("/news")} className="btn btn-quiet">
              {t.home.allNews} &rarr;
            </Link>
          </div>
          <div className="notices">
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

      {/* Donor wall */}
      {donors.length ? (
        <section id="thanks" style={{ background: "var(--white)" }}>
          <div className="wrap">
            <div className="sec-head">
              <div>
                <p className="eyebrow">{t.home.thanksEyebrow}</p>
                <h2>{t.home.thanksTitle}</h2>
                <p className="lede">{t.home.thanksLede}</p>
              </div>
            </div>
            <div className="donors">
              {donors.map((d) => (
                <div
                  key={d.id}
                  className="donor"
                  style={{ "--src": tools.color(d.group) } as React.CSSProperties}
                >
                  <b>{d.name}</b>
                  <p>{loc(lang, d.es, "gave", d.gave)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* About */}
      <section id="about">
        <div className="wrap">
          <div className="about-grid">
            <div>
              <p className="eyebrow">{t.home.aboutEyebrow}</p>
              <h2>{t.home.aboutTitle}</h2>
              <p className="lede" style={{ marginTop: "1rem" }}>
                {t.home.aboutP1}
              </p>
              <p className="lede" style={{ marginTop: "1rem" }}>
                {t.home.aboutP2}
              </p>
              <div
                style={{
                  display: "flex",
                  gap: "0.6rem",
                  flexWrap: "wrap",
                  marginTop: "1.75rem",
                }}
              >
                <a href="mailto:sennparents@gmail.com" className="btn btn-quiet">
                  {t.home.emailUs}
                </a>
                <a href="#join" className="btn btn-quiet">
                  {t.home.joinList} &rarr;
                </a>
              </div>
            </div>
            <div>
              <p className="eyebrow">{t.home.directory}</p>
              <ul className="dir-list">
                {groups.map((g) => (
                  <li key={g.slug}>
                    <Link href={path(`/groups/${g.slug}`)}>
                      <span className="dot" style={{ background: g.color }}></span>
                      {loc(lang, g.es, "full", g.full)}
                      <span className="go">&rarr;</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <UmbrellaFooter />

      <EventSheet ev={sheetEvent} onClose={() => setSheetId(null)} />
    </>
  );
}
