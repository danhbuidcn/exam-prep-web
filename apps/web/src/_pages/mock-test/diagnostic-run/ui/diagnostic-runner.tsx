"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import type { AttemptAnswer } from "@exam-prep/shared";
import type { DoneTestlet, NextTestlet, PlacementOutcome } from "@exam-prep/core";
import { TakeHeader } from "@/components/take/take-header";
import { regeneratePlanAction } from "../api/regenerate-plan-actions";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { Narrator } from "@/features/test-taker";
import { QuestionGroup } from "@/features/test-taker";
import { finishPlacementAction, nextTestletAction } from "../api/diagnostic-run-actions";
import { answeredCount, skillAfter, type Skill } from "../model/diagnostic-flow";

type Testlet = Extract<NextTestlet, { status: "testlet" }>;
type Done = Record<Skill, DoneTestlet[]>;

const btnPrimary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground hover:bg-primary/85 disabled:opacity-50";
const btnOutline =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border bg-card px-6 text-sm font-semibold hover:bg-muted disabled:opacity-50";
const NO_CHECKED = new Set<string>();
const SKILL_CODE = { reading: "r", listening: "l" } as const;

export function PlacementRunner({ locale }: { locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [done, setDone] = useState<Done>({ reading: [], listening: [] });
  const [skipped, setSkipped] = useState<Skill[]>([]);
  const [testlet, setTestlet] = useState<Testlet | null>(null);
  const [answers, setAnswers] = useState<Record<string, AttemptAnswer>>({});
  const [outcome, setOutcome] = useState<PlacementOutcome | null>(null);
  const [failed, setFailed] = useState<null | (() => void)>(null);
  const [hint, setHint] = useState(false);
  const [pending, start] = useTransition();
  const started = useRef(false);

  const finish = useCallback(
    (all: Done) =>
      start(async () => {
        const result = await finishPlacementAction(all);
        if (!result) return setFailed(() => () => finish(all));
        setFailed(null);
        setTestlet(null);
        setOutcome(result);
      }),
    [],
  );

  const load = useCallback(
    (skill: Skill | null, all: Done) =>
      start(async () => {
        let current = skill;
        while (current) {
          const next = await nextTestletAction(current, all[current]);
          if (!next) return setFailed(() => () => load(current, all));
          if (next.status === "testlet") {
            setFailed(null);
            setAnswers({});
            setHint(false);
            setTestlet(next);
            window.scrollTo({ top: 0 });
            return;
          }
          if (next.status === "empty") setSkipped((cur) => [...cur, current!]);
          current = skillAfter(current, all[current].length, true);
        }
        finish(all);
      }),
    [finish],
  );

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    load("reading", { reading: [], listening: [] });
  }, [load]);

  const submitTestlet = () => {
    if (!testlet) return;
    if (answeredCount(answers) === 0) return setHint(true);
    const skill = testlet.skill;
    const already = done[skill].some((item) => item.ref === testlet.ref);
    const all = already ? done : { ...done, [skill]: [...done[skill], { ref: testlet.ref, answers }] };
    setDone(all);
    const after = skillAfter(skill, all[skill].length);
    if (after) load(after, all);
    else finish(all);
  };

  const restart = () => {
    const empty = { reading: [], listening: [] };
    setOutcome(null);
    setDone(empty);
    setSkipped([]);
    load("reading", empty);
  };

  const updatePlan = () =>
    start(async () => {
      await regeneratePlanAction();
      router.push("/ielts/plan");
    });

  const setAnswer = (id: string, value: string | string[]) => setAnswers((cur) => ({ ...cur, [id]: { ...cur[id], value } }));
  const toggleFlag = (id: string) => setAnswers((cur) => ({ ...cur, [id]: { ...cur[id], flagged: !cur[id]?.flagged } }));

  const header = (
    <TakeHeader exit={{ label: tr("diag.exit"), href: "/ielts/plan" }} title={tr("diag.title")}>
      {testlet && !outcome && (
        <span className="text-sm font-semibold" data-testid="testlet-label">
          {fill(tr("diag.testlet"), { skill: tr(`skill.${SKILL_CODE[testlet.skill]}`), n: testlet.index })}
        </span>
      )}
    </TakeHeader>
  );

  if (outcome) {
    const card = (skill: Skill) => {
      const result = outcome[skill];
      return (
        <div className="rounded-2xl border bg-card p-4" data-testid={`result-${skill}`}>
          <p className="text-sm text-muted-foreground">{tr(`skill.${SKILL_CODE[skill]}`)}</p>
          <p className="text-2xl font-semibold">{result ? result.band.toFixed(1) : tr("diag.noBand")}</p>
          {!result && skipped.includes(skill) && (
            <p className="text-xs text-muted-foreground">{fill(tr("diag.skipped"), { skill: tr(`skill.${SKILL_CODE[skill]}`) })}</p>
          )}
        </div>
      );
    };
    return (
      <div className="flex min-h-screen flex-col">
        {header}
        <main className="mx-auto w-full max-w-xl space-y-4 p-4 sm:p-8" data-testid="placement-result">
          <h1 className="text-2xl font-semibold">{tr("diag.resultTitle")}</h1>
          <div className="rounded-[20px] bg-primary/10 p-5 text-center">
            <p className="text-sm text-muted-foreground">{tr("diag.estimate")}</p>
            <p className="text-5xl font-bold">{outcome.overall == null ? tr("diag.noBand") : outcome.overall.toFixed(1)}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {card("reading")}
            {card("listening")}
          </div>
          <p className="text-sm text-muted-foreground">{tr("diag.resultNote")}</p>
          <div className="rounded-2xl border border-dashed p-4">
            <p className="font-medium">{tr("diag.fourSkills")}</p>
            <p className="text-sm text-muted-foreground">{tr("diag.fourSkillsBody")}</p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={btnOutline} onClick={restart} disabled={pending}>
              {tr("diag.retake")}
            </button>
            <button type="button" className={btnPrimary} onClick={updatePlan} disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {tr("diag.update")}
              <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 p-4 sm:p-6">
        <p className="text-sm font-medium text-primary-text">{tr("diag.finding")}</p>
        {failed && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-warning/15 p-4 text-sm">
            {tr("diag.failed")}
            <button type="button" className={btnOutline} onClick={failed} disabled={pending}>
              {tr("plan.retry")}
            </button>
          </div>
        )}
        {!testlet && !failed && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {tr("diag.loading")}
          </p>
        )}
        {testlet && (
          <div
            className={cn("grid gap-6", testlet.section.paragraphs?.length && "lg:grid-cols-2", pending && "opacity-60")}
            data-testid="testlet"
          >
            <div className="space-y-4">
              {testlet.skill === "listening" ? (
                <div className="space-y-3 rounded-2xl border bg-card p-4">
                  <h2 className="font-semibold">{testlet.section.title}</h2>
                  <Narrator key={testlet.ref} section={testlet.section} locale={locale} />
                </div>
              ) : (
                <article className="space-y-4 rounded-2xl border bg-card p-4 text-base leading-7 lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto">
                  <h2 className="text-xl font-semibold">{testlet.section.title}</h2>
                  {testlet.section.paragraphs?.map((p) => (
                    <p key={p.label}>
                      <span className="mr-2 font-semibold text-primary-text">{p.label}</span>
                      {p.text}
                    </p>
                  ))}
                </article>
              )}
            </div>
            <div className="space-y-6">
              {testlet.section.groups.map((group) => (
                <QuestionGroup
                  key={group.id}
                  group={group}
                  locale={locale}
                  answers={answers}
                  onAnswer={setAnswer}
                  onFlag={toggleFlag}
                  checked={NO_CHECKED}
                  onCheck={() => {}}
                />
              ))}
              {hint && (
                <p role="alert" className="text-sm text-destructive">
                  {tr("diag.answerOne")}
                </p>
              )}
              <div className="flex justify-end">
                <button type="button" className={btnPrimary} onClick={submitTestlet} disabled={pending} data-testid="testlet-next">
                  {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                  {tr("diag.next")}
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        )}
        {!testlet && (
          <Link href="/ielts/dashboard" className="sr-only">
            {tr("diag.exit")}
          </Link>
        )}
      </main>
    </div>
  );
}
