import { DICTS } from "./dict";

type Lang = "en" | "es";

/**
 * The same page in the given language. Spanish pages live under /es with
 * the same paths: "/groups/pac" -> "/es/groups/pac", "/#join" -> "/es#join".
 */
export function localePath(lang: Lang, path: string) {
  if (lang === "en") return path;
  if (path === "/") return "/es";
  if (path.startsWith("/#") || path.startsWith("/?")) return `/es${path.slice(1)}`;
  if (path.startsWith("/")) return `/es${path}`;
  return path;
}

/**
 * A database row's text in the current language. Rows carry machine (or
 * hand-corrected) Spanish in `es`, keyed by field; anything untranslated
 * falls back to the English.
 */
export function loc(
  lang: Lang,
  es: Record<string, string> | undefined,
  key: string,
  english: string,
): string;
export function loc(
  lang: Lang,
  es: Record<string, string> | undefined,
  key: string,
  english: string | undefined,
): string | undefined;
export function loc(
  lang: Lang,
  es: Record<string, string> | undefined,
  key: string,
  english: string | undefined,
) {
  if (lang === "es" && es?.[key]) return es[key];
  return english;
}

/** "2026-12-08" -> "Tue, Dec 8" or "mar 8 de dic". */
export function fmtDate(iso: string, lang: Lang = "en") {
  const d = DICTS[lang].date;
  const [y, m, day] = iso.split("-").map(Number);
  const dow = d.days[new Date(y, m - 1, day).getDay()];
  return d.format(dow, d.months[m - 1], day);
}

/** "7:00 PM" -> "7:00 p. m." in Spanish. */
export function fmtTime(label: string, lang: Lang = "en") {
  if (lang === "en") return label;
  if (label === "All day") return "Todo el día";
  if (label === "Time TBD") return "Hora por confirmar";
  const e = DICTS.es.event;
  return label.replace(/\s*PM$/i, ` ${e.pm}`).replace(/\s*AM$/i, ` ${e.am}`);
}

export function monthShort(iso: string, lang: Lang = "en") {
  return DICTS[lang].date.months[Number(iso.slice(5, 7)) - 1];
}
