"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Lock, Play } from "lucide-react";
import type { RoadWeek } from "@exam-prep/core";
import { cn } from "@/shared/lib";

type Labels = { weekRow: string; weekUnit: string; dayRow: string; here: string; locked: string; tiers: Record<string, string> };
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));

export function RoadWeeks({ weeks, openWeek, labels, vi }: { weeks: RoadWeek[]; openWeek: number; labels: Labels; vi: boolean }) {
  const [open, setOpen] = useState<Set<number>>(new Set([openWeek]));
  const toggle = (week: number) =>
    setOpen((prev) => (prev.has(week) ? new Set([...prev].filter((w) => w !== week)) : new Set(prev).add(week)));
  let lastTier = "";
  return (
    <div className="flex flex-col gap-2" data-testid="day-weeks">
      {weeks.map((w) => {
        const isOpen = open.has(w.week);
        const tierHead = w.tier !== lastTier ? labels.tiers[w.tier] : null;
        lastTier = w.tier;
        return (
          <div key={w.week} className="contents">
            {tierHead && <h2 className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{tierHead}</h2>}
            <section
              data-testid="day-week-row"
              data-week={w.week}
              className={cn("overflow-hidden rounded-[20px] border bg-card", w.current && "border-primary")}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(w.week)}
                className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-muted"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <b>{fill(labels.weekRow, { n: w.week })}</b>
                  <span className="text-[13px] text-muted-foreground">
                    {fill(labels.weekUnit, { u: w.unit, topic: vi ? w.topicVi : w.topic })}
                  </span>
                </span>
                <span className={cn("text-[13px] tabular-nums", w.done === w.total ? "text-success" : "text-muted-foreground")}>
                  {w.done}/{w.total}
                </span>
                {isOpen ? <ChevronUp className="size-4" aria-hidden /> : <ChevronDown className="size-4" aria-hidden />}
              </button>
              {isOpen && (
                <ul className="flex flex-col px-2 pb-2">
                  {w.days.map((d) => {
                    const inner = (
                      <>
                        <span
                          aria-hidden
                          className={cn("flex w-5 flex-none justify-center", d.state === "done" ? "text-success" : "text-muted-foreground")}
                        >
                          {d.state === "done" ? (
                            <Check className="size-4" />
                          ) : d.state === "current" ? (
                            <Play className="size-3.5" />
                          ) : (
                            <Lock className="size-3.5" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <b>{fill(labels.dayRow, { n: d.day })}</b> {d.title}
                        </span>
                        {d.state === "current" && (
                          <span className="rounded-full bg-primary/12 px-2.5 py-0.5 text-xs font-medium text-primary">{labels.here}</span>
                        )}
                      </>
                    );
                    const row = "flex min-h-11 items-center gap-3 rounded-[10px] px-2 py-1.5 text-sm";
                    return (
                      <li key={d.day} data-testid="day-row" data-state={d.state}>
                        {d.state === "current" ? (
                          <Link href="/ielts/plan/today" className={cn(row, "bg-primary/8 hover:bg-muted")}>
                            {inner}
                          </Link>
                        ) : (
                          <div className={cn(row, d.state === "locked" && "opacity-50")} aria-disabled={d.state === "locked" || undefined}>
                            {inner}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        );
      })}
    </div>
  );
}
