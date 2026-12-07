"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormulaText } from "@/components/ui/FormulaText";
import type { ExplainedStep } from "@/lib/chat/solutionExplainer";
import { useT } from "@/lib/i18n/LocaleContext";

export function DetailedSolutionPanel({ steps }: { steps: ExplainedStep[] }) {
  const t = useT();
  return (
    <Card className="border-accent-foreground/20 bg-accent/40">
      <CardHeader>
        <CardTitle className="text-sm">{t("detailedSolution.title")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {steps.map((step, i) => (
          <div key={i} className="space-y-1">
            <p className="text-sm font-semibold">
              {i + 1}. <FormulaText text={step.title} />
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              <FormulaText text={step.explanation} />
            </p>
            {step.relatedTopicSlug && (
              <Link
                href={`/topic/${step.relatedTopicSlug}`}
                className="inline-block text-xs text-primary underline hover:no-underline"
              >
                {t("detailedSolution.related")} {step.relatedTopicTitle}
              </Link>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
