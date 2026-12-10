"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useGroupTools } from "@/components/GroupsProvider";
import { fmtDate, fmtTime, loc, localePath, useLang, useT } from "@/lib/i18n";
import { downloadIcs, googleCalendarLink } from "@/lib/ics";
import { mapLink, placeLine, SCHOOL, type SennEvent } from "@/lib/umbrella-data";

/** Google Calendar link plus an .ics download for Apple and Outlook. */
export function AddToCalendar({
  ev,
  className = "btn btn-quiet",
}: {
  ev: SennEvent;
  className?: string;
}) {
  const t = useT();
  return (
    <>
      <a
        href={googleCalendarLink(ev)}
        target="_blank"
        rel="noopener"
        className={className}
      >
        + {t.event.google}
      </a>
      <button type="button" className={className} onClick={() => downloadIcs(ev)}>
        + {t.event.ics}
      </button>
    </>
  );
}

/** The full-details sheet that opens when someone taps an event. */
export default function EventSheet({
  ev,
  onClose,
}: {
  ev: SennEvent | undefined;
  onClose: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const tools = useGroupTools();

  useEffect(() => {
    document.body.style.overflow = ev ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [ev]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!ev) return null;
  const map = mapLink(ev);
  const owner = ev.groups[0];

  return (
    <div
      className="sheet open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sheet-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
      >
        <button className="sheet-close" aria-label={t.event.close} onClick={onClose}>
          &times;
        </button>
        <div className="tags">
          {ev.tags.map((tag) => (
            <span key={tag} className="tag-pill">
              {t.tags[tag] ?? tag}
            </span>
          ))}
        </div>
        <h3 id="sheet-title">{loc(lang, ev.es, "title", ev.title)}</h3>
        <div className="sheet-row">
          <b>{t.event.when}</b>
          <span>
            {fmtDate(ev.date, lang)} &middot; {fmtTime(ev.time, lang)}
            {ev.ends ? ` ${t.event.to} ${fmtTime(ev.ends, lang)}` : ""}
          </span>
        </div>
        <div className="sheet-row">
          <b>{t.event.where}</b>
          <span>
            {placeLine(ev, lang)}
            {map ? (
              <>
                {" "}
                &middot;{" "}
                <a href={map} target="_blank" rel="noopener">
                  {t.event.map}
                </a>
              </>
            ) : null}
          </span>
        </div>
        {ev.place.virtual ? (
          <div className="sheet-row">
            <b>{t.event.online}</b>
            <span>
              <a href={ev.place.virtual} target="_blank" rel="noopener">
                {t.event.joinCall}
              </a>
            </span>
          </div>
        ) : null}
        <div className="sheet-row">
          <b>{t.event.who}</b>
          <span>{ev.groups.map((g) => tools.full(g)).join(t.event.and)}</span>
        </div>
        <p className="sheet-body">{loc(lang, ev.es, "body", ev.body)}</p>
        {ev.slots?.length ? (
          <>
            <p className="lbl" style={{ marginBottom: "0.6rem" }}>
              {t.event.openSlots}
            </p>
            {ev.slots.map((s, i) => (
              <div className="slot" key={s.label}>
                <span className="left">{loc(lang, ev.es, `slot.${i}`, s.label)}</span>
                <span className="count">
                  <b>{s.open}</b> {t.event.open} &middot; {s.filled} {t.event.filled}
                </span>
              </div>
            ))}
          </>
        ) : null}
        <div
          style={{
            display: "flex",
            gap: "0.6rem",
            flexWrap: "wrap",
            marginTop: "1.5rem",
          }}
        >
          <AddToCalendar ev={ev} />
        </div>
        {owner === SCHOOL ? null : <p style={{ marginTop: "1rem" }}>
          <Link
            href={localePath(lang, `/groups/${owner}#contact`)}
            className="link-more"
            onClick={onClose}
          >
            {t.event.ask(tools.name(owner))} &rarr;
          </Link>
        </p>}
      </div>
    </div>
  );
}
