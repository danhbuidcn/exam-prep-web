"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock, Flag } from "lucide-react";
import type { AttemptRow, TestRow } from "@exam-prep/core";
import type { AttemptAnswer, AttemptAnswers, TestQuestion, TestSection } from "@exam-prep/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { clock, fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { saveAttemptAction, submitAttemptAction } from "./actions";
import { Narrator } from "./narrator";
import { QuestionGroup } from "./question-group";

const numbersOf = (q: TestQuestion) => Array.from({ length: q.selectCount ?? 1 }, (_, i) => q.number + i);
const filled = (q: TestQuestion, a?: AttemptAnswer) =>
  Array.isArray(a?.value) ? Math.min(a.value.length, q.selectCount ?? 1) : typeof a?.value === "string" && a.value.trim() ? 1 : 0;

export function Taker({ attempt, test, locale }: { attempt: AttemptRow; test: TestRow; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const storageKey = `attempt:${attempt.id}`;
  const skill = test.skill as "listening" | "reading";
  const sections = useMemo(
    () => test.body.sections.filter((s) => !attempt.parts.length || attempt.parts.includes(s.partNumber)),
    [test, attempt.parts],
  );
  const [partIndex, setPartIndex] = useState(0);
  const [answers, setAnswers] = useState<AttemptAnswers>(attempt.answers ?? {});
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [showTranscript, setShowTranscript] = useState(false);
  const [readingTab, setReadingTab] = useState<"passage" | "questions">("questions");
  const [dialog, setDialog] = useState<"submit" | "exit" | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [pending, run] = useTransition();
  const [now, setNow] = useState(() => Date.now());
  const mounted = useRef(Date.now());
  const submitted = useRef(false);

  // The browser copy is the working copy: a reload keeps every answer. The server copy is written on leave / part change / submit.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as AttemptAnswers | null;
      if (saved && Object.keys(saved).length >= Object.keys(attempt.answers ?? {}).length) setAnswers(saved);
    } catch {}
  }, [storageKey, attempt.answers]);
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(answers)); } catch {}
  }, [answers, storageKey]);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const elapsed = (attempt.elapsed_seconds ?? 0) + Math.floor((now - mounted.current) / 1000);
  const remaining = attempt.deadline_at ? Math.floor((new Date(attempt.deadline_at).getTime() - now) / 1000) : null;
  const section: TestSection = sections[partIndex];
  const questions = useMemo(() => sections.flatMap((s) => s.groups.flatMap((g) => g.questions)), [sections]);
  const total = questions.reduce((n, q) => n + (q.selectCount ?? 1), 0);
  const answeredCount = questions.reduce((n, q) => n + filled(q, answers[q.id]), 0);
  const flagged = questions.filter((q) => answers[q.id]?.flagged);

  const sync = useCallback(async () => {
    const ok = await saveAttemptAction(attempt.id, answers, elapsed);
    setSaveFailed(!ok);
    return ok;
  }, [attempt.id, answers, elapsed]);

  const goToPart = (index: number) => {
    void sync();
    setPartIndex(index);
    window.scrollTo({ top: 0 });
  };

  const submit = useCallback(
    (auto = false) =>
      run(async () => {
        if (submitted.current) return;
        submitted.current = true;
        const res = await submitAttemptAction(attempt.id, answers, elapsed);
        if (!res.ok) {
          submitted.current = false;
          setSaveFailed(true);
          setDialog(null);
          return;
        }
        try { localStorage.removeItem(storageKey); } catch {}
        router.push(`/ielts/${skill}/${test.id}/result?attempt=${attempt.id}${auto ? "&timeup=1" : ""}`);
      }),
    [answers, attempt.id, elapsed, router, skill, storageKey, test.id],
  );

  useEffect(() => {
    if (remaining !== null && remaining <= 0 && !submitted.current) {
      setTimeUp(true);
      submit(true);
    }
  }, [remaining, submit]);

  const setAnswer = (id: string, value: string | string[]) => setAnswers((cur) => ({ ...cur, [id]: { ...cur[id], value } }));
  const toggleFlag = (id: string) => setAnswers((cur) => ({ ...cur, [id]: { ...cur[id], flagged: !cur[id]?.flagged } }));
  const jump = (number: number) => document.getElementById(`q-${number}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  const jumpFlagged = () => {
    const sorted = flagged.map((q) => q.number).sort((a, b) => a - b);
    if (!sorted.length) return;
    const current = section.questionFrom;
    const next = sorted.find((n) => n >= current && n <= section.questionTo) ?? sorted[0];
    const target = sections.findIndex((s) => next >= s.questionFrom && next <= s.questionTo);
    if (target !== partIndex) setPartIndex(target);
    setTimeout(() => jump(next), 50);
  };

  const blank = total - answeredCount;
  const partName = (s: TestSection) => fill(tr(skill === "listening" ? "ieltsPartLabel" : "ieltsPassageLabel"), { n: s.partNumber });
  const timerText = remaining !== null ? clock(remaining) : clock(elapsed);
  const timerClass = remaining === null ? "" : remaining <= 60 ? "text-destructive" : remaining <= 300 ? "text-warning" : "";

  const questionsPane = (
    <div className="space-y-8">
      {section.groups.map((group) => (
        <QuestionGroup
          key={group.id}
          group={group}
          locale={locale}
          answers={answers}
          onAnswer={setAnswer}
          onFlag={toggleFlag}
          checked={checked}
          onCheck={(id) => setChecked((cur) => new Set(cur).add(id))}
        />
      ))}
    </div>
  );

  const passagePane = (
    <article className="space-y-4 text-base leading-7">
      <h2 className="text-xl font-semibold">{section.title}</h2>
      {section.paragraphs?.map((p) => (
        <p key={p.label}>
          <span className="mr-2 font-semibold text-primary-text">{p.label}</span>
          {p.text}
        </p>
      ))}
    </article>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:gap-4 sm:px-6">
          <button type="button" onClick={() => setDialog("exit")} aria-label={tr("ieltsExit")} className="flex h-11 items-center gap-1 rounded-full px-2 text-sm font-medium hover:bg-muted">
            <ArrowLeft className="size-5" aria-hidden />
            <span className="hidden sm:inline">{tr("ieltsExit")}</span>
          </button>
          <p className="hidden max-w-48 truncate text-sm font-semibold xl:block">{test.title}</p>
          <nav className="flex min-w-0 flex-1 gap-1 overflow-x-auto" aria-label={test.title}>
            {sections.map((s, i) => (
              <button
                key={s.partNumber}
                type="button"
                onClick={() => goToPart(i)}
                aria-current={i === partIndex}
                className={cn("flex h-10 shrink-0 items-baseline gap-2 rounded-full border px-4 pt-2 text-sm font-semibold", i === partIndex ? "border-primary bg-primary/10 text-primary-text" : "border-transparent text-primary-text/80")}
              >
                {partName(s)}
                <span className="hidden text-xs font-normal text-muted-foreground sm:inline">{fill(tr("ieltsQuestionRange"), { from: s.questionFrom, to: s.questionTo })}</span>
              </button>
            ))}
          </nav>
          <span className={cn("flex items-center gap-1 text-lg font-semibold tabular-nums", timerClass)} aria-live="off"><Clock className="size-4" aria-hidden />{timerText}</span>
          <span className="hidden text-sm tabular-nums text-muted-foreground sm:inline">{answeredCount}/{total}</span>
          <Button onClick={() => setDialog("submit")} disabled={pending}>{tr(attempt.parts.length ? "ieltsFinish" : "ieltsSubmit")}</Button>
        </div>
        {(saveFailed || timeUp) && (
          <p role="alert" className="bg-warning/15 px-4 py-2 text-center text-sm">{tr(timeUp ? "ieltsTimeUp" : "ieltsSaveFailed")}</p>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-3 pb-32 pt-6 sm:px-6">
        {skill === "listening" ? (
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Narrator section={section} locale={locale} />
              {attempt.mode !== "exam" && (
                <Button type="button" variant="ghost" onClick={() => setShowTranscript((v) => !v)}>
                  {tr(showTranscript ? "ieltsHideTranscript" : "ieltsTranscript")}
                </Button>
              )}
            </div>
            {showTranscript && (
              <ul className="space-y-2 rounded-2xl bg-muted p-4 text-sm">
                {section.transcript?.map((line, i) => (
                  <li key={i}><span className="mr-2 font-semibold">{line.speaker}</span>{line.text}</li>
                ))}
              </ul>
            )}
            {questionsPane}
          </div>
        ) : (
          <>
            <div className="mb-4 flex gap-1 rounded-full bg-muted p-1 lg:hidden" role="tablist">
              {(["passage", "questions"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={readingTab === tab}
                  onClick={() => setReadingTab(tab)}
                  className={cn("h-10 flex-1 rounded-full text-sm font-medium", readingTab === tab ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground")}
                >
                  {tr(tab === "passage" ? "ieltsTabPassage" : "ieltsTabQuestions")}
                </button>
              ))}
            </div>
            <div className="grid gap-8 lg:grid-cols-2">
              <div className={cn("lg:sticky lg:top-[4.5rem] lg:h-[calc(100vh-9rem)] lg:overflow-y-auto lg:overscroll-contain lg:pb-10 lg:pr-3", readingTab !== "passage" && "hidden lg:block")}>{passagePane}</div>
              <div className={cn(readingTab !== "questions" && "hidden lg:block")}>{questionsPane}</div>
            </div>
          </>
        )}
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2 sm:px-6">
          <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{answeredCount}/{total}</span>
          <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
            {section.groups.flatMap((g) => g.questions).flatMap((q) =>
              numbersOf(q).map((n, i) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => jump(q.number)}
                  aria-label={String(n)}
                  className={cn(
                    "relative flex size-9 shrink-0 items-center justify-center rounded-lg border text-sm tabular-nums",
                    filled(q, answers[q.id]) > i ? "border-transparent bg-primary/15 text-primary-text" : "border-border text-muted-foreground",
                    answers[q.id]?.flagged && "border-warning",
                  )}
                >
                  {n}
                </button>
              )),
            )}
          </div>
          <button
            type="button"
            onClick={jumpFlagged}
            disabled={flagged.length === 0}
            className="flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm text-warning disabled:opacity-40"
          >
            <Flag className="size-4" aria-hidden />
            {flagged.length > 0 ? flagged.length : ""}
          </button>
        </div>
      </footer>

      <Dialog open={dialog === "submit"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{blank > 0 ? fill(tr("ieltsSubmitBlank"), { n: blank }) : tr("ieltsSubmitConfirm")}</DialogTitle>
            <DialogDescription>
              {blank > 0 ? tr("ieltsSubmitBlankBody") : ""}
              {flagged.length > 0 && ` ${fill(tr("ieltsSubmitFlagged"), { n: flagged.length, list: flagged.map((q) => q.number).sort((a, b) => a - b).join(", ") })}`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>{tr("ieltsContinue")}</Button>
            <Button disabled={pending} onClick={() => submit()}>{blank > 0 ? tr("ieltsSubmitAnyway") : tr("ieltsSubmit")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "exit"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tr("ieltsExitTitle")}</DialogTitle>
            <DialogDescription>{tr("ieltsExitBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>{tr("ieltsContinue")}</Button>
            <Button disabled={pending} onClick={() => run(async () => { await sync(); router.push("/ielts/mock-tests"); })}>{tr("ieltsLeave")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
