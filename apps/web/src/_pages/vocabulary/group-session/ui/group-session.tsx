"use client";

import { useCallback, useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { ROAD_HREF } from "@/entities/learning-road";
import { TakeHeader } from "@/shared/ui";
import { TAKE_COLUMN, TAKE_STAGE } from "@/shared/ui";
import { lessonScope, SavedScope, useSavedState } from "@/shared/ui";
import { useStepNav } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { EntryCard } from "@/features/vocabulary";
import type { GroupDetail } from "@/features/vocabulary";
import { McqStep, NextRow } from "./mcq-step";
import { DoneStep } from "./done-step";
import { PRACTICE, Step, buildSteps } from "./group-steps";
import { HookStep, PassageStep } from "./intro-steps";
import { ListenStep } from "./listen-step";
import { MatchStep } from "./match-step";
import { WriteStep } from "./write-step";

export function GroupSession({
  group,
  locale,
  roadNode,
  userId,
}: {
  group: GroupDetail;
  locale: Locale;
  roadNode: string | null;
  userId: string;
}) {
  return (
    <SavedScope scope={lessonScope(userId, "group", group.slug)}>
      <GroupLesson group={group} locale={locale} roadNode={roadNode} />
    </SavedScope>
  );
}

const isBooleanRecord = (saved: unknown): saved is Record<string, boolean> =>
  typeof saved === "object" && saved !== null && !Array.isArray(saved);

function GroupLesson({ group, locale, roadNode }: { group: GroupDetail; locale: Locale; roadNode: string | null }) {
  const tr = (key: string) => t(locale, key);
  const steps = useMemo(() => buildSteps(group), [group]);
  const nav = useStepNav(steps.length);
  const { index, max } = nav;
  const [results, setResults] = useSavedState<Record<string, boolean>>("results", {}, isBooleanRecord);
  const practiceIds = steps.filter((s) => PRACTICE.includes(s.kind)).map((s) => s.id);
  const firstTryCorrect = practiceIds.filter((id) => results[id]).length;

  const record = useCallback((id: string, correct: boolean) => setResults((r) => (id in r ? r : { ...r, [id]: correct })), [setResults]);
  const next = nav.next;
  const exit = roadNode ? { label: tr("road.exit"), href: ROAD_HREF } : { label: tr("wordGroups.s.exit"), href: "/ielts/vocab" };

  const renderStep = (step: Step): React.ReactNode => {
    let body: React.ReactNode = null;
    switch (step.kind) {
      case "hook":
        body = <HookStep group={group} locale={locale} onNext={next} />;
        break;
      case "passage":
        body = <PassageStep group={group} locale={locale} onNext={next} />;
        break;
      case "card":
        body = (
          <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {fill(tr("wordGroups.s.wordN"), { i: step.i! + 1, n: group.words.length })}
            </span>
            <EntryCard word={group.words[step.i!]} locale={locale} />
            <NextRow label={tr("wordGroups.s.next")} onNext={next} />
          </section>
        );
        break;
      case "contrast":
        body = (
          <section className="flex flex-col gap-3 rounded-[20px] border bg-card p-4 sm:p-6">
            <h2 className="text-xl font-bold">{group.contrast?.titleVi ?? tr("wordGroups.s.contrast")}</h2>
            <ul className="flex flex-col gap-2">
              {group.contrast?.rows.map((r) => (
                <li key={r.label} className="flex flex-col gap-0.5 rounded-xl border px-3 py-2.5">
                  <b className="text-primary-text">{r.label}</b>
                  <span>{r.noteVi}</span>
                  {r.exampleEn && <span className="italic text-muted-foreground">{r.exampleEn}</span>}
                </li>
              ))}
            </ul>
            <NextRow label={tr("wordGroups.s.next")} onNext={next} />
          </section>
        );
        break;
      case "match":
        body = <MatchStep key={step.id} id={step.id} group={group} locale={locale} onResult={(ok) => record(step.id, ok)} onNext={next} />;
        break;
      case "fill":
      case "coll":
      case "form":
      case "recall": {
        const mcq = group.exercises[step.kind]!;
        const title =
          step.kind === "form" ? (mcq as { kindVi?: string }).kindVi || tr("wordGroups.s.form") : tr(`wordGroups.s.${step.kind}`);
        body = (
          <McqStep
            key={step.id}
            id={step.id}
            title={title}
            mcq={mcq}
            locale={locale}
            onResult={(ok) => record(step.id, ok)}
            onNext={next}
          />
        );
        break;
      }
      case "listen":
        body = <ListenStep key={step.id} id={step.id} group={group} locale={locale} onResult={(ok) => record(step.id, ok)} onNext={next} />;
        break;
      case "write":
        body = <WriteStep key={step.id} id={step.id} group={group} locale={locale} onNext={next} />;
        break;
      case "done":
        body = (
          <DoneStep group={group} locale={locale} roadNode={roadNode} firstTryCorrect={firstTryCorrect} questions={practiceIds.length} />
        );
        break;
    }
    return body;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TakeHeader
        exit={exit}
        below={
          <div
            className="flex h-1.5 gap-0.5 bg-muted"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={steps.length - 1}
            aria-valuenow={index}
          >
            {steps.map((s, i) => (
              <button
                key={s.id}
                type="button"
                tabIndex={-1}
                disabled={i > max}
                aria-label={fill(tr("step.goTo"), { n: i + 1 })}
                aria-current={i === index ? "step" : undefined}
                onClick={() => nav.goTo(i)}
                className={cn(
                  "relative h-full min-w-0 flex-1 transition-colors before:absolute before:inset-x-0 before:-top-4 before:-bottom-4 before:content-['']",
                  i <= index ? "bg-primary" : i <= max ? "bg-primary/35 hover:bg-primary/60" : "bg-muted",
                )}
              />
            ))}
          </div>
        }
      >
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{locale === "vi" ? group.titleVi : group.titleEn}</span>
        <button
          type="button"
          onClick={nav.back}
          disabled={index === 0}
          aria-label={tr("step.back")}
          title="Alt+←"
          className="flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <ArrowLeft className="size-4" aria-hidden />
          <span className="hidden sm:inline">{tr("step.back")}</span>
        </button>
        <span className="text-sm tabular-nums text-muted-foreground">
          {index + 1}/{steps.length}
        </span>
      </TakeHeader>
      <main className={cn(TAKE_STAGE, !nav.ready && "invisible")}>
        <div className={TAKE_COLUMN}>
          {steps.slice(0, max + 1).map((s, i) => (
            <div key={s.id} hidden={i !== index} data-testid={i === index ? `group-step-${s.kind}` : undefined}>
              {renderStep(s)}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
