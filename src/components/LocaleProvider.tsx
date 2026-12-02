"use client";

import { createContext, useContext } from "react";
import { ui, type Locale } from "@/lib/i18n";

const Ctx = createContext<Locale>("en");

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <Ctx.Provider value={locale}>{children}</Ctx.Provider>;
}

export function useT() {
  const locale = useContext(Ctx);
  return { locale, t: (key: string) => ui[locale][key] ?? key };
}
