"use client";

import "./pron.css";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { PronResult, PronStepView } from "@exam-prep/core";
import { TAKE_COLUMN, TAKE_STAGE } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { PRON_HREF } from "@/features/pronunciation";
import { usePronLesson } from "../model/use-pron-lesson";
import { PronHeader } from "./pron-header";
import { CardsBody, CardsFoot } from "./rule-cards";
import { ExercisePanel } from "./exercise-panel";
import { ExerciseFoot } from "./exercise-foot";
import { ResultView } from "./pron-result";

export function PronLesson({
  step,
  locale,
  roadNode,
  prior,
}: {
  step: PronStepView;
  locale: Locale;
  roadNode: string | null;
  prior: PronResult | null;
}) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const router = useRouter();
  const lesson = usePronLesson(step, locale, roadNode, prior);
  const { phase, setPhase, setCard, run, setRun, item, draft, failed, start, result, busy, play, title } = lesson;

  let body: React.ReactNode = null;
  let foot: React.ReactNode = null;
  if (phase === "cards") {
    body = <CardsBody lesson={lesson} step={step} locale={locale} />;
    foot = <CardsFoot lesson={lesson} step={step} locale={locale} />;
  } else if (phase === "ex") {
    if (!run || !item || !draft) {
      body = failed ? (
        <button type="button" className="pn-btn out mx-auto" onClick={() => void start()}>
          {tr("pronunciation.sendFailed")}
        </button>
      ) : (
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" aria-hidden />
      );
    } else {
      body = <ExercisePanel lesson={lesson} item={item} draft={draft} locale={locale} />;
      foot = <ExerciseFoot lesson={lesson} item={item} draft={draft} locale={locale} />;
    }
  } else if (result) {
    body = (
      <ResultView
        result={result}
        step={step}
        locale={locale}
        roadNode={roadNode}
        title={title}
        onPlay={play}
        busy={busy === "start"}
        onAgain={() => void start()}
        onCards={() => {
          setCard(0);
          setPhase("cards");
          setRun(null);
          window.scrollTo({ top: 0 });
        }}
        onContinue={() => router.push(PRON_HREF)}
      />
    );
  }

  return (
    <div className="pn-lesson flex min-h-screen flex-col" data-testid="pron-lesson" data-phase={phase}>
      <PronHeader lesson={lesson} roadNode={roadNode} locale={locale} />
      <main className={TAKE_STAGE}>
        <div className={cn(TAKE_COLUMN, "flex flex-col gap-4")}>{body}</div>
      </main>
      {foot && <div className="sticky bottom-0 z-10">{foot}</div>}
    </div>
  );
}
