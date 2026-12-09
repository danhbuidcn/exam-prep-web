"use client";

import { ClipboardList } from "lucide-react";
import { useTransition } from "react";
import type { ExamSeries } from "@exam-prep/core";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { startExamAction } from "@/shared/api";

export function ExamSelect({ series, module, locale }: { series: ExamSeries[]; module: "academic" | "general"; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [pending, run] = useTransition();
  const skill = (s: string) => tr(s === "listening" ? "ieltsListening" : "ieltsReading");
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{tr("examPickSet")}</h2>
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr))]">
        {series.map((s) => {
          const disabled = s.missing.length > 0;
          return (
            <article
              key={s.series}
              className={cn(
                "flex min-w-0 flex-col gap-3 rounded-[var(--radius-hero)] border bg-card p-5 shadow-card transition-[transform,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-pop)] motion-reduce:transition-none",
                disabled ? "opacity-60" : "hover:-translate-y-0.5 hover:shadow-lift",
              )}
              data-testid="exam-set"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex size-11 items-center justify-center rounded-[14px] bg-primary/15 text-primary-text">
                  <ClipboardList className="size-[22px]" aria-hidden />
                </span>
                <span className="inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-xs font-medium text-muted-foreground">
                  {tr(module === "academic" ? "ieltsAcademic" : "ieltsGeneral")}
                </span>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold leading-6 [overflow-wrap:anywhere]">{s.series}</h3>
                <p className="text-sm text-muted-foreground">{tr("examSummaryTotals")}</p>
              </div>
              <p className={cn("text-sm", disabled ? "text-warning" : "text-muted-foreground")}>
                {disabled
                  ? fill(tr("examMissing"), { skill: skill(s.missing[0]) })
                  : s.takenCount
                    ? fill(tr("examTaken"), { n: s.takenCount })
                    : tr("examNever")}
              </p>
              <Button
                size="form"
                className="mt-auto h-[52px] w-full rounded-2xl text-base font-bold"
                disabled={disabled || pending}
                onClick={() =>
                  run(async () => {
                    await startExamAction(s.series, module);
                  })
                }
              >
                {tr("examStart")}
              </Button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
