"use client";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { TopicMasteryStatus } from "@/lib/types/db";
import { useT } from "@/lib/i18n/LocaleContext";
import type { UiStringKey } from "@/lib/i18n/uiStrings";

const STATUS_KEY: Record<TopicMasteryStatus, UiStringKey> = {
  not_started: "mastery.notStarted",
  in_progress: "mastery.inProgress",
  struggling: "mastery.struggling",
  mastered: "mastery.mastered",
};

const STATUS_VARIANT: Record<TopicMasteryStatus, "secondary" | "default" | "destructive"> = {
  not_started: "secondary",
  in_progress: "default",
  struggling: "destructive",
  mastered: "default",
};

export function MasteryBar({
  title,
  status,
  masteryScore,
}: {
  title: string;
  status: TopicMasteryStatus;
  masteryScore: number;
}) {
  const t = useT();
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{title}</span>
        <Badge variant={STATUS_VARIANT[status]}>{t(STATUS_KEY[status])}</Badge>
      </div>
      <Progress value={masteryScore} />
    </div>
  );
}
