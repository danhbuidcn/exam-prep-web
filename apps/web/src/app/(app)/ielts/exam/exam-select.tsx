"use client";

import { useState, useTransition } from "react";
import { Lock } from "lucide-react";
import type { ExamSeries } from "@exam-prep/core";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { startExamAction } from "../actions";

const COMBOS = [
  { key: "comboFull", parts: "L + R + W + S", locked: true },
  { key: "comboWriting", parts: "L + R + W", locked: true },
  { key: "comboSpeaking", parts: "S", locked: true },
  { key: "comboLR", parts: "L + R", locked: false },
];

export function ExamSelect({ series, module, locale }: { series: ExamSeries[]; module: "academic" | "general"; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const usable = series.filter((s) => s.missing.length === 0);
  const [picked, setPicked] = useState(usable[0]?.series ?? "");
  const [pending, run] = useTransition();
  const skill = (s: string) => tr(s === "listening" ? "ieltsListening" : "ieltsReading");
  return (
    <>
      <section className="space-y-3 rounded-3xl border bg-card p-5">
        <h2 className="text-lg font-semibold">{tr("examPickSet")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {series.map((s) => {
            const disabled = s.missing.length > 0;
            const on = picked === s.series;
            return (
              <button
                key={s.series}
                type="button"
                disabled={disabled}
                aria-pressed={on}
                onClick={() => setPicked(s.series)}
                className={cn("space-y-1 rounded-2xl border-2 p-4 text-left", on ? "border-primary bg-primary/10" : "border-border", disabled && "opacity-60")}
              >
                <span className="block font-semibold">{s.series}</span>
                <span className="block text-sm text-muted-foreground">{s.takenCount ? fill(tr("examTaken"), { n: s.takenCount }) : tr("examNever")}</span>
                {disabled && <span className="block text-sm text-warning">{fill(tr("examMissing"), { skill: skill(s.missing[0]) })}</span>}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3 rounded-3xl border bg-card p-5">
        <h2 className="text-lg font-semibold">{tr("examPickCombo")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COMBOS.map((c) => (
            <div key={c.key} aria-disabled={c.locked} className={cn("space-y-1 rounded-2xl border-2 p-4", c.locked ? "opacity-60" : "border-primary bg-primary/10")}>
              <p className="font-semibold">{tr(c.key)}</p>
              <p className="text-sm text-muted-foreground">{c.parts}</p>
              {c.locked && <p className="flex items-center gap-1 text-sm text-warning"><Lock className="size-3.5" aria-hidden />{tr("examSoon")}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-3xl border bg-card p-5">
        <p className="font-semibold">{picked} · {tr(module === "academic" ? "ieltsAcademic" : "ieltsGeneral")} · {tr("comboLR")}</p>
        <p className="text-muted-foreground">{tr("examSummaryTotals")}</p>
        <Button disabled={!picked || pending} onClick={() => run(async () => { await startExamAction(picked, module); })}>{tr("examStart")}</Button>
      </section>
    </>
  );
}
