"use client";

import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { dmy } from "./pace-card";

export type PaceOption = { pace: 12 | 9 | 6; detail?: { hours: number; finishOn: string } };

export function PaceOptions({
  options,
  value,
  onChange,
  locale,
  className,
}: {
  options: PaceOption[];
  value: number;
  onChange: (pace: 12 | 9 | 6) => void;
  locale: Locale;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={t(locale, "pace.label")}
      className={cn("flex flex-col gap-2.5", className)}
      data-testid="pace-options"
    >
      {options.map(({ pace, detail }) => {
        const on = value === pace;
        return (
          <button
            key={pace}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(pace)}
            data-testid={`pace-${pace}`}
            className={cn(
              "flex min-h-[72px] items-start gap-3 rounded-[20px] border-2 bg-card px-4 py-3.5 text-left",
              on ? "border-primary bg-primary/6" : "border-border hover:border-primary/50",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "mt-0.5 flex size-[22px] flex-none items-center justify-center rounded-full border-2",
                on ? "border-primary" : "border-input",
              )}
            >
              {on && <span className="size-2.5 rounded-full bg-primary" />}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <b className="text-base leading-6">
                {fill(t(locale, "pace.option"), { n: pace })}{" "}
                <i className="ml-1.5 text-xs font-semibold not-italic text-primary">{t(locale, `pace.name.${pace}`)}</i>
              </b>
              <small className="text-[13px] leading-5 text-muted-foreground">{t(locale, `pace.desc.${pace}`)}</small>
              {detail && (
                <small className="text-[13px] leading-5 text-muted-foreground">
                  {fill(t(locale, "pace.detail"), { h: String(detail.hours).replace(".0", ""), d: dmy(detail.finishOn) })}
                </small>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
