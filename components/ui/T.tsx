"use client";

import { useT } from "@/lib/i18n/LocaleContext";
import type { UiStringKey } from "@/lib/i18n/uiStrings";

/** Drop-in translated string for use inside server-rendered pages --
 * `<T k="dashboard.welcome" vars={{name}} />` -- avoids converting the whole
 * page (which fetches data server-side) into a client component just to
 * localize a couple of static headings. */
export function T({ k, vars }: { k: UiStringKey; vars?: Record<string, string | number> }) {
  const t = useT();
  return <>{t(k, vars)}</>;
}
