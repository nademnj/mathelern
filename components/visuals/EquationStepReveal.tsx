"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/LocaleContext";

export interface EquationStepRevealProps {
  steps: { label: string; expression: string }[];
}

export function EquationStepReveal({ steps }: EquationStepRevealProps) {
  const [visible, setVisible] = useState(1);
  const t = useT();

  return (
    <div className="mx-auto max-w-md space-y-3">
      <div className="space-y-2 rounded-md border border-border p-4">
        {steps.slice(0, visible).map((step, i) => (
          <div key={i} className="flex items-baseline justify-between gap-4">
            <span className="text-sm text-muted-foreground">{step.label}</span>
            <span className="rounded bg-accent px-1.5 py-0.5 font-mono text-base text-accent-foreground">
              {step.expression}
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={visible <= 1}
          onClick={() => setVisible((v) => Math.max(1, v - 1))}
        >
          {t("equationStep.back")}
        </Button>
        <span className="text-xs text-muted-foreground">
          {t("equationStep.stepOf", { current: visible, total: steps.length })}
        </span>
        <Button
          size="sm"
          disabled={visible >= steps.length}
          onClick={() => setVisible((v) => Math.min(steps.length, v + 1))}
        >
          {t("equationStep.next")}
        </Button>
      </div>
    </div>
  );
}
