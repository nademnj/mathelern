"use client";

import Link from "next/link";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { LocaleToggle } from "@/components/ui/LocaleToggle";
import { useT } from "@/lib/i18n/LocaleContext";
import type { UiStringKey } from "@/lib/i18n/uiStrings";

export function StudentHeader({
  displayName,
  gradeLevel,
  schoolTrack,
}: {
  displayName: string;
  gradeLevel: number | string;
  schoolTrack: string;
}) {
  const t = useT();
  const trackKey = (`track.${schoolTrack}` in { "track.mittelschule_m": 1, "track.fos": 1, "track.realschule": 1 }
    ? `track.${schoolTrack}`
    : "track.realschule") as UiStringKey;

  return (
    <header className="flex items-center justify-between border-b px-6 py-4">
      <Link href="/dashboard" className="font-semibold">
        MatheLern
      </Link>
      <nav className="flex items-center gap-4 text-sm">
        <Link href="/dashboard">{t("nav.lessons")}</Link>
        <Link href="/progress">{t("nav.progress")}</Link>
        <span className="text-muted-foreground">
          {displayName} · {t("nav.gradeLabel", { n: gradeLevel })} ({t(trackKey)})
        </span>
        <LocaleToggle />
        <form action={logout}>
          <Button variant="outline" size="sm" type="submit">
            {t("nav.logout")}
          </Button>
        </form>
      </nav>
    </header>
  );
}
