"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Locale } from "./types";
import { t, type UiStringKey } from "./uiStrings";

const STORAGE_KEY = "mathelern:locale";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

// Client-only preference (no account-level column for it) -- read once from
// localStorage on mount, written back on every change. Defaults to German so
// server-rendered content and the first client paint always agree (no
// hydration flash), then flips to the student's saved choice immediately.
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("de");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "de" || saved === "fr") setLocaleState(saved);
    } catch {
      // localStorage unavailable (private mode, etc.) -- stay on German.
    }
  }, []);

  function setLocale(next: Locale) {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }

  function toggleLocale() {
    setLocale(locale === "de" ? "fr" : "de");
  }

  return <LocaleContext.Provider value={{ locale, setLocale, toggleLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within a LocaleProvider");
  return ctx;
}

/** `t("key", {var: 1})` bound to the current locale. */
export function useT() {
  const { locale } = useLocale();
  return (key: UiStringKey, vars?: Record<string, string | number>) => t(key, locale, vars);
}

