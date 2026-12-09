import { to24h } from "./time";
import type { SennEvent } from "./umbrella-data";

/* Calendar files for "Add to calendar" and the subscribable feed. Times
   are Chicago wall-clock times, so every event carries TZID. */

const TZ = "America/Chicago";

const VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  "TZID:America/Chicago",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:-0600",
  "TZOFFSETTO:-0500",
  "TZNAME:CDT",
  "DTSTART:19700308T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:-0500",
  "TZOFFSETTO:-0600",
  "TZNAME:CST",
  "DTSTART:19701101T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

/** "2026-12-08" + "7:00 PM" -> "20261208T190000". */
function stamp(date: string, time: string) {
  const hhmm = to24h(time) || "00:00";
  return `${date.replace(/-/g, "")}T${hhmm.replace(":", "")}00`;
}

/** Start and end stamps. No end time means one hour. */
export function eventTimes(ev: SennEvent) {
  const start = stamp(ev.date, ev.time);
  if (ev.ends && to24h(ev.ends)) return { start, end: stamp(ev.date, ev.ends) };
  const [h, m] = (to24h(ev.time) || "00:00").split(":").map(Number);
  const endH = Math.min(h + 1, 23);
  return {
    start,
    end: `${ev.date.replace(/-/g, "")}T${String(endH).padStart(2, "0")}${String(m).padStart(2, "0")}00`,
  };
}

function where(ev: SennEvent) {
  const p = ev.place;
  if (p.kind === "virtual") return p.virtual ?? p.name;
  if (p.kind === "offsite") return `${p.name}, ${p.address ?? ""}`;
  return [p.name, p.room, "5900 N Glenwood Ave, Chicago IL 60660"]
    .filter(Boolean)
    .join(", ");
}

function escapeText(s: string) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/* Lines over 75 octets must be folded. Folding by characters is close
   enough for calendar apps and keeps multi-byte text intact. */
function fold(line: string) {
  const out = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  out.push(rest);
  return out.join("\r\n");
}

function vevent(ev: SennEvent, now: string) {
  const { start, end } = eventTimes(ev);
  const desc = [ev.body, ev.place.virtual ? `Video: ${ev.place.virtual}` : ""]
    .filter(Boolean)
    .join("\n\n");
  return [
    "BEGIN:VEVENT",
    `UID:${ev.id}@sennparents.com`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=${TZ}:${start}`,
    `DTEND;TZID=${TZ}:${end}`,
    `SUMMARY:${escapeText(ev.title)}`,
    `LOCATION:${escapeText(where(ev))}`,
    `DESCRIPTION:${escapeText(desc)}`,
    "END:VEVENT",
  ];
}

export function buildIcs(events: SennEvent[], name = "Senn Parents") {
  const now = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Senn Parents//Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(name)}`,
    `X-WR-TIMEZONE:${TZ}`,
    ...VTIMEZONE,
    ...events.flatMap((ev) => vevent(ev, now)),
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** Save one event as an .ics file (Apple Calendar, Outlook). */
export function downloadIcs(ev: SennEvent) {
  const blob = new Blob([buildIcs([ev], ev.title)], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${ev.title.replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "event"}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function googleCalendarLink(ev: SennEvent) {
  const { start, end } = eventTimes(ev);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${start}/${end}`,
    ctz: TZ,
    details: ev.body,
    location: where(ev),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
