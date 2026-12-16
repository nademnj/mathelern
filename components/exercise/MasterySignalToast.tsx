"use client";

import { useT } from "@/lib/i18n/LocaleContext";

export function MasterySignalToast() {
  const t = useT();
  return (
    <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
      {t("mastery.signalToast")}
    </div>
  );
}
