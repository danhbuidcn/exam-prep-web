"use client";

import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { TakeHeader } from "@/shared/ui";
import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { Narrator, QuestionGroup } from "@/features/test-taker";
import { SKILL_CODE, usePlacementRun } from "../model/use-placement-run";
import { btnOutline, btnPrimary } from "./placement-buttons";
import { PlacementResult } from "./placement-result";

const NO_CHECKED = new Set<string>();

export function PlacementRunner({ locale }: { locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { testlet, answers, outcome, failed, hint, pending, skipped, submitTestlet, restart, updatePlan, setAnswer, toggleFlag } =
    usePlacementRun();

  const header = (
    <TakeHeader exit={{ label: tr("diagnostic.exit"), href: "/ielts/plan" }} title={tr("diagnostic.title")}>
      {testlet && !outcome && (
        <span className="text-sm font-semibold" data-testid="testlet-label">
          {fill(tr("diagnostic.testlet"), { skill: tr(`skill.${SKILL_CODE[testlet.skill]}`), n: testlet.index })}
        </span>
      )}
    </TakeHeader>
  );

  if (outcome) {
    return (
      <PlacementResult
        locale={locale}
        header={header}
        outcome={outcome}
        skipped={skipped}
        pending={pending}
        restart={restart}
        updatePlan={updatePlan}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 p-4 sm:p-6">
        <p className="text-sm font-medium text-primary-text">{tr("diagnostic.finding")}</p>
        {failed && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-warning/15 p-4 text-sm">
            {tr("diagnostic.failed")}
            <button type="button" className={btnOutline} onClick={failed} disabled={pending}>
              {tr("plan.retry")}
            </button>
          </div>
        )}
        {!testlet && !failed && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {tr("diagnostic.loading")}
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
                  {tr("diagnostic.answerOne")}
                </p>
              )}
              <div className="flex justify-end">
                <button type="button" className={btnPrimary} onClick={submitTestlet} disabled={pending} data-testid="testlet-next">
                  {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                  {tr("diagnostic.next")}
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        )}
        {!testlet && (
          <Link href="/ielts/dashboard" className="sr-only">
            {tr("diagnostic.exit")}
          </Link>
        )}
      </main>
    </div>
  );
}
