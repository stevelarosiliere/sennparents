"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import Nav from "@/components/Nav";
import UmbrellaFooter from "@/components/home/UmbrellaFooter";
import { useGroups } from "@/components/GroupsProvider";
import { loc, localePath, useLang, useT } from "@/lib/i18n";
import { TAG_COLORS, UNSORTED } from "@/lib/umbrella-data";
import { chicagoToday, to12h } from "@/lib/time";
import { errorText } from "@/lib/errors";

type Tag = "meeting" | "volunteer" | "fundraiser" | "social" | "training";
type PlaceKind = "senn" | "offsite" | "virtual";

/** Public "Submit an event" form. Lands in the group's approval queue. */
export default function SubmitEvent() {
  const t = useT();
  const s = t.submit;
  const lang = useLang();
  const path = (p: string) => localePath(lang, p);
  const groups = useGroups() ?? [];
  const submit = useMutation(api.events.submit);

  const [group, setGroup] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [tags, setTags] = useState<Tag[]>([]);
  const [kind, setKind] = useState<PlaceKind>("senn");
  const [placeName, setPlaceName] = useState("");
  const [room, setRoom] = useState("");
  const [address, setAddress] = useState("");
  const [virtual, setVirtual] = useState("");
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<
    { kind: "idle" } | { kind: "sending" } | { kind: "done" } | { kind: "error"; msg: string }
  >({ kind: "idle" });

  /* Group pages can link here as ?group=<slug> */
  useEffect(() => {
    const g = new URLSearchParams(window.location.search).get("group");
    if (g) setGroup(g);
  }, []);

  const reset = () => {
    setTitle("");
    setDate("");
    setStart("");
    setEnd("");
    setTags([]);
    setBody("");
    setNote("");
    setState({ kind: "idle" });
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ kind: "sending" });
    const opt = (v: string) => (v.trim() ? v.trim() : undefined);
    try {
      await submit({
        group: group || UNSORTED,
        title,
        date,
        time: start ? to12h(start) : "",
        ends: end ? to12h(end) : undefined,
        tags,
        place: {
          kind,
          name:
            placeName.trim() ||
            (kind === "senn" ? "Senn High School" : kind === "virtual" ? "Online" : ""),
          room: kind === "senn" ? opt(room) : undefined,
          address: kind === "offsite" ? opt(address) : undefined,
          virtual: kind === "offsite" ? undefined : opt(virtual),
        },
        body,
        submitter: {
          name,
          email,
          phone: opt(phone),
          note: opt(note),
          lang,
        },
        website,
      });
      setState({ kind: "done" });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setState({ kind: "error", msg: errorText(err) });
    }
  };

  return (
    <>
      <Nav
        links={[
          { href: path("/#groups"), label: t.nav.groups },
          { href: path("/#calendar"), label: t.nav.events },
          { href: path("/#join"), label: t.nav.join, pill: true },
        ]}
        brandHref={path("/")}
        switchTo={localePath(lang === "en" ? "es" : "en", "/events/submit")}
      />
      <main>
        <section>
          <div className="wrap" style={{ maxWidth: 760 }}>
            <p className="eyebrow">{t.home.calEyebrow}</p>
            <h1 className="page-title">{s.title}</h1>
            <p className="lede" style={{ marginBottom: "2rem" }}>
              {s.lede}
            </p>

            {state.kind === "done" ? (
              <div className="join-card">
                <div className="picked">{s.doneTitle}</div>
                <p style={{ color: "var(--ink-60)", margin: "0.75rem 0 1.25rem" }}>
                  {s.doneBody(email)}
                </p>
                <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
                  <button type="button" className="btn btn-quiet" onClick={reset}>
                    {s.another}
                  </button>
                  <Link href={path("/#calendar")} className="btn btn-quiet">
                    {t.nav.events} &rarr;
                  </Link>
                </div>
              </div>
            ) : (
              <form className="join-card submit-form" onSubmit={send}>
                <label className="f">
                  <span className="lbl">{s.group}</span>
                  <select value={group} onChange={(e) => setGroup(e.target.value)}>
                    <option value="">{s.notSure}</option>
                    {groups.map((g) => (
                      <option key={g.slug} value={g.slug}>
                        {loc(lang, g.es, "full", g.full)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="f">
                  <span className="lbl">{s.eventName}</span>
                  <input
                    required
                    maxLength={140}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={s.eventNamePh}
                  />
                </label>

                <div className="f-row">
                  <label className="f">
                    <span className="lbl">{s.date}</span>
                    <input
                      type="date"
                      required
                      min={chicagoToday()}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </label>
                  <label className="f">
                    <span className="lbl">{s.starts}</span>
                    <input
                      type="time"
                      required
                      value={start}
                      onChange={(e) => setStart(e.target.value)}
                    />
                  </label>
                  <label className="f">
                    <span className="lbl">{s.ends}</span>
                    <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
                  </label>
                </div>

                <span className="lbl">{s.kind}</span>
                <div className="chips">
                  {Object.keys(TAG_COLORS).map((key) => (
                    <label className="chip" key={key}>
                      <input
                        type="checkbox"
                        checked={tags.includes(key as Tag)}
                        onChange={() =>
                          setTags((cur) =>
                            cur.includes(key as Tag)
                              ? cur.filter((x) => x !== key)
                              : [...cur, key as Tag],
                          )
                        }
                      />
                      {t.tags[key]}
                    </label>
                  ))}
                </div>

                <div className="f-row">
                  <label className="f">
                    <span className="lbl">{s.where}</span>
                    <select
                      value={kind}
                      onChange={(e) => {
                        setKind(e.target.value as PlaceKind);
                        setPlaceName("");
                      }}
                    >
                      <option value="senn">{s.atSenn}</option>
                      <option value="offsite">{s.elsewhere}</option>
                      <option value="virtual">{s.online}</option>
                    </select>
                  </label>
                  <label className="f">
                    <span className="lbl">
                      {kind === "senn" ? s.placeAtSenn : kind === "offsite" ? s.venue : s.platform}
                    </span>
                    <input
                      required={kind === "offsite"}
                      value={placeName}
                      onChange={(e) => setPlaceName(e.target.value)}
                      placeholder={
                        kind === "senn" ? s.placeAtSennPh : kind === "offsite" ? s.venuePh : "Zoom"
                      }
                    />
                  </label>
                </div>
                {kind === "senn" ? (
                  <label className="f">
                    <span className="lbl">{s.room}</span>
                    <input
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                      placeholder={s.roomPh}
                    />
                  </label>
                ) : null}
                {kind === "offsite" ? (
                  <label className="f">
                    <span className="lbl">{s.address}</span>
                    <input
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={s.addressPh}
                    />
                  </label>
                ) : null}
                {kind !== "offsite" ? (
                  <label className="f">
                    <span className="lbl">{kind === "virtual" ? s.link : s.hybrid}</span>
                    <input
                      type="url"
                      required={kind === "virtual"}
                      value={virtual}
                      onChange={(e) => setVirtual(e.target.value)}
                      placeholder="https://meet.google.com/…"
                    />
                  </label>
                ) : null}

                <label className="f">
                  <span className="lbl">{s.details}</span>
                  <textarea
                    required
                    rows={5}
                    maxLength={4000}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={s.detailsPh}
                  />
                </label>

                <h3 style={{ margin: "1.5rem 0 0.25rem" }}>{s.aboutYou}</h3>
                <p style={{ color: "var(--ink-60)", marginBottom: "1rem" }}>{s.aboutYouNote}</p>
                <div className="f-row">
                  <label className="f">
                    <span className="lbl">{s.name}</span>
                    <input
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.home.namePh}
                    />
                  </label>
                  <label className="f">
                    <span className="lbl">{s.email}</span>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.home.emailPh}
                    />
                  </label>
                </div>
                <label className="f">
                  <span className="lbl">{s.phone}</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>
                <label className="f">
                  <span className="lbl">{s.note}</span>
                  <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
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

                {state.kind === "error" ? (
                  <p className="form-error" role="alert">
                    {state.msg}
                  </p>
                ) : null}
                <button
                  type="submit"
                  className="btn btn-green"
                  style={{ width: "100%", justifyContent: "center" }}
                  disabled={state.kind === "sending"}
                >
                  {state.kind === "sending" ? s.sending : s.send}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
      <UmbrellaFooter />
    </>
  );
}
