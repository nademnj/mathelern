"use client";

import { useLocale } from "@/lib/i18n/LocaleContext";

export function LocaleToggle() {
  const { locale, toggleLocale } = useLocale();

  return (
    <button
      onClick={toggleLocale}
      className="rounded-md border border-border px-2 py-1 text-xs font-medium hover:bg-muted"
      aria-label={locale === "de" ? "Passer au français" : "Auf Deutsch wechseln"}
      title={locale === "de" ? "Passer au français" : "Auf Deutsch wechseln"}
    >
      {locale === "de" ? "🇩🇪 DE" : "🇫🇷 FR"}
    </button>
  );
}
