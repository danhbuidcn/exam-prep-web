"use client";

import { useState, useTransition } from "react";
import { ERROR_REASONS, type ErrorReason } from "@exam-prep/shared";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { setReasonAction } from "@/shared/api";

export function ReasonPicker({
  attemptId,
  questionId,
  current,
  auto,
  locale,
}: {
  attemptId: string;
  questionId: string;
  current: ErrorReason;
  auto: boolean;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const [open, setOpen] = useState(false);
  const [pending, run] = useTransition();
  const choose = (reason: ErrorReason | null) =>
    run(async () => {
      await setReasonAction(attemptId, questionId, reason);
      setOpen(false);
    });
  const chip = "h-9 rounded-full border px-3 text-[13px] disabled:opacity-50";
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="min-h-11 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-muted"
      >
        {tr("errChange")}
      </button>
      {open && (
        <div role="listbox" aria-label={tr("errChange")} className="flex basis-full flex-wrap gap-1.5">
          {ERROR_REASONS.map((r) => {
            const on = r === current && !auto;
            return (
              <button
                key={r}
                type="button"
                role="option"
                aria-selected={on}
                disabled={pending}
                onClick={() => choose(r)}
                className={cn(chip, on ? "border-primary bg-primary/12" : "border-input bg-card")}
              >
                {tr(`errReason_${r}`)}
              </button>
            );
          })}
          {!auto && (
            <button
              type="button"
              disabled={pending}
              onClick={() => choose(null)}
              className={cn(chip, "border-transparent text-muted-foreground hover:bg-muted")}
            >
              {tr("errReset")}
            </button>
          )}
        </div>
      )}
    </>
  );
}
