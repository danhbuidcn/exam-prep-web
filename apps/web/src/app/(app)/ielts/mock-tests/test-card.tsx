"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, Headphones, BookOpen } from "lucide-react";
import type { TestProgress, TestSummary } from "@exam-prep/core";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { discardAttemptAction } from "../actions";

const PARTS = { listening: 4, reading: 3 } as const;
const MINUTES = { listening: 32, reading: 60 } as const;

type Skill = keyof typeof PARTS;

export function TestCard({ test, locale, bare }: { test: TestSummary & { progress: TestProgress }; locale: Locale; /** Inside the "in progress" box: show Resume / Start over buttons. In the grid the whole card is the link. */ bare?: boolean }) {
  const tr = (key: string) => t(locale, key);
  const skill = test.skill as Skill;
  const open = test.progress.openAttempt;
  const [scopeOpen, setScopeOpen] = useState(false);
  const [redoOpen, setRedoOpen] = useState(false);
  const [parts, setParts] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<"instant" | "end">("end");
  const [pending, run] = useTransition();

  const base = `/ielts/${skill}/${test.id}`;
  const startHref = parts.length ? `${base}?parts=${parts.join(",")}&feedback=${feedback}` : base;
  const resumeHref = open?.parts.length ? `${base}?parts=${open.parts.join(",")}` : base;
  const toggle = (n: number) => setParts((cur) => (cur.includes(n) ? cur.filter((p) => p !== n) : [...cur, n].sort()));
  const partName = (n: number) => fill(tr(skill === "listening" ? "ieltsPartLabel" : "ieltsPassageLabel"), { n });

  let badge: string | null = null;
  if (!open) {
    if (test.progress.practicedParts.length) badge = fill(tr("ieltsPracticed"), { n: test.progress.practicedParts.length, total: PARTS[skill] });
    else if (test.progress.submittedCount === 0) badge = tr("ieltsNew");
  }

  const Icon = skill === "listening" ? Headphones : BookOpen;
  const info = (
    <>
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", skill === "listening" ? "bg-sky-600/10 text-sky-700 dark:text-sky-300" : "bg-violet-600/10 text-violet-700 dark:text-violet-300")}>
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{test.title}</span>
        <span className="block text-sm text-muted-foreground">
          {fill(tr("ieltsQuestionsMinutes"), { n: test.question_count, m: MINUTES[skill] })}
          {open && ` · ${fill(tr("ieltsAnswered"), { a: open.answered, n: test.question_count })}`}
        </span>
        {!bare && test.topics.length > 0 && <span className="block truncate text-sm text-muted-foreground">{[...new Set(test.topics)].slice(0, 2).join(" · ")}</span>}
      </span>
    </>
  );

  return (
    <div className={bare ? "" : "min-w-0"}>
      {open && !bare ? (
        <Link href={resumeHref} aria-label={test.title} className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-primary bg-card p-4 text-left">
          {info}
          <span className="shrink-0 rounded-full bg-warning/15 px-2.5 py-1 text-xs font-medium text-warning">{tr("ieltsInProgress")}</span>
        </Link>
      ) : open ? (
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex min-w-0 flex-1 items-center gap-3">{info}</span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setRedoOpen(true)}>{tr("ieltsRedo")}</Button>
            <Button render={<Link href={resumeHref} />}>{tr("ieltsResume")}</Button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setScopeOpen(true)} aria-label={test.title} className="flex w-full min-w-0 items-center gap-3 rounded-2xl border bg-card p-4 text-left hover:border-primary/60">
          {info}
          {badge && <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary-text">{badge}</span>}
        </button>
      )}

      <Dialog open={scopeOpen} onOpenChange={setScopeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{test.title}</DialogTitle>
            <DialogDescription className="sr-only">{tr("ieltsStart")}</DialogDescription>
          </DialogHeader>
          <button
            type="button"
            onClick={() => setParts([])}
            className={cn("w-full rounded-2xl border-2 p-4 text-left", parts.length === 0 ? "border-primary bg-primary/10" : "border-border")}
          >
            <span className="flex items-center justify-between font-medium">{tr("ieltsFullTest")}{parts.length === 0 && <Check className="size-4 text-primary-text" aria-hidden />}</span>
            <span className="text-sm text-muted-foreground">{fill(tr("ieltsFullTestHint"), { n: test.question_count, m: MINUTES[skill] })}</span>
          </button>
          <div className="space-y-2">
            <p className="text-sm font-medium">{tr("ieltsPartsOnly")}</p>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: PARTS[skill] }, (_, i) => i + 1).map((n) => {
                const on = parts.includes(n);
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => toggle(n)}
                    aria-pressed={on}
                    className={cn("flex h-11 items-center gap-1 rounded-full border-2 px-4 text-sm", on ? "border-primary bg-primary/10 text-primary-text" : "border-border")}
                  >
                    {partName(n)}
                    {test.progress.practicedParts.includes(n) && <Check className="size-3.5 text-success" aria-label={tr("ieltsPartDone")} />}
                  </button>
                );
              })}
            </div>
            {parts.length > 0 && (
              <div className="flex gap-1 rounded-full bg-muted p-1" role="group">
                {(["instant", "end"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFeedback(mode)}
                    aria-pressed={feedback === mode}
                    className={cn("h-10 flex-1 rounded-full px-3 text-sm", feedback === mode ? "bg-card font-medium text-primary-text shadow-sm" : "text-muted-foreground")}
                  >
                    {tr(mode === "instant" ? "ieltsCheckWhile" : "ieltsCheckAtEnd")}
                  </button>
                ))}
              </div>
            )}
            {parts.length > 0 && <p className="text-xs text-muted-foreground">{tr("ieltsPartsHint")}</p>}
          </div>
          <DialogFooter>
            <Button render={<Link href={startHref} />} className="w-full">{tr("ieltsStart")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={redoOpen} onOpenChange={setRedoOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tr("ieltsRedoTitle")}</DialogTitle>
            <DialogDescription>{tr("ieltsRedoBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRedoOpen(false)}>{tr("ieltsKeep")}</Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() => run(async () => { await discardAttemptAction(open!.id); setRedoOpen(false); })}
            >
              {tr("ieltsDiscard")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
