"use client";

import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n/LocaleContext";

export function AnswerInputNumeric({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const t = useT();
  return (
    <Input
      type="number"
      inputMode="decimal"
      step="any"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder={t("label.answer")}
      className="max-w-[200px] text-center text-lg"
      autoFocus
    />
  );
}
