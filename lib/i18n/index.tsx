"use client";

import { createContext, useContext } from "react";
import { DICTS, type Dict } from "./dict";

export type Lang = "en" | "es";

const LangContext = createContext<Lang>("en");

/** Set once per root layout: app/(en) is English, app/(es) is Spanish. */
export function LangProvider({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}

/** The fixed UI strings for the current language. */
export function useT(): Dict {
  return DICTS[useLang()];
}

export { localePath, loc, fmtDate, fmtTime } from "./format";
