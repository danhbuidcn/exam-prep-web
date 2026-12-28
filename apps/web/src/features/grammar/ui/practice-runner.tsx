"use client";

import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { ROAD_HREF } from "@/entities/learning-road";
import { QuestionStrip } from "@/shared/ui";
import { TakeHeader } from "@/shared/ui";
import { TAKE_STAGE } from "@/shared/ui";
import { ArrowLeft } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { answerText, type Exercise, type Lang } from "./grammar-shared";
import { PracticeQuestion } from "./practice-question";
import { PracticeSummary } from "./practice-summary";
import { usePracticeRun, type PracticeItem } from "../model/use-practice-run";

export type { Done, PracticeItem } from "../model/use-practice-run";

// A redo remounts the run with no saved answers; the progress on the server stays untouched.
export function PracticeRunner(props: Omit<ComponentProps<typeof PracticeRun>, "onRedo">) {
  const [round, setRound] = useState(0);
  return <PracticeRun key={round} {...props} prior={round ? {} : props.prior} onRedo={() => setRound(round + 1)} />;
}

function PracticeRun({
  locale,
  explainLang,
  mode,
  title,
  exitHref,
  items,
  prior,
  nextHref,
  roadNode = null,
  onRedo,
}: {
  locale: Locale;
  explainLang: Lang;
  mode: "lesson" | "mistakes";
  title: string;
  exitHref: string;
  items: PracticeItem[];
  prior: Record<string, string>;
  nextHref: string | null;
  roadNode?: string | null;
  onRedo: () => void;
}) {
  const tr = (key: string) => t(locale, key);
  const run = usePracticeRun({ items, prior, mode });
  const { N, results, nav, index, review, setReview, item, e } = run;
  const explanation = (x: { explanationVi: string | null; explanationEn: string | null }) =>
    explainLang === "en" ? (x.explanationEn ?? x.explanationVi) : (x.explanationVi ?? x.explanationEn);
  const rightText = (ex: Pick<Exercise, "type" | "options">, d: { answers: string[]; alreadyCorrect: boolean }) =>
    d.alreadyCorrect ? tr("grammar.alreadyCorrect") : answerText(ex, d.answers[0] ?? "", tr("grammar.alreadyCorrect"));

  const header = (
    <TakeHeader
      exit={roadNode ? { label: tr("road.exit"), href: ROAD_HREF } : { label: tr("grammar.exit"), href: exitHref }}
      title={title}
      below={
        <QuestionStrip
          label={fill(tr("grammar.counter"), { n: Math.min(index + 1, N), total: N })}
          count={N}
          current={Math.min(index, N - 1)}
          answered={(i) => items[i].exercise.id in results}
          onSelect={nav.goTo}
          canSelect={(i) => i <= nav.max}
        />
      }
    >
      <span className="flex-1" />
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
    </TakeHeader>
  );

  if (!item || !e) {
    return (
      <div className="flex min-h-screen flex-col">
        {header}
        <div className={TAKE_STAGE}>
          <PracticeSummary
            items={items}
            results={results}
            mode={mode}
            title={title}
            nextHref={nextHref}
            roadNode={roadNode}
            review={review}
            setReview={setReview}
            onRedo={onRedo}
            locale={locale}
            tr={tr}
            explanation={explanation}
            rightText={rightText}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <div className={TAKE_STAGE}>
        <PracticeQuestion run={run} exercise={e} locale={locale} tr={tr} explanation={explanation} rightText={rightText} />
      </div>
    </div>
  );
}
