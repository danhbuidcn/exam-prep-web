"use client";

import Link from "next/link";
import { RoadFinish } from "@/entities/learning-road";
import { TAKE_COLUMN } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import type { Locale } from "@exam-prep/i18n";
import type { Done, PracticeItem } from "../model/use-practice-run";
import { btnOutline, btnPrimary, card, type Exercise } from "./grammar-shared";
import { PracticeReview } from "./practice-review";

export function PracticeSummary({
  items,
  results,
  mode,
  title,
  nextHref,
  roadNode,
  review,
  setReview,
  onRedo,
  locale,
  tr,
  explanation,
  rightText,
}: {
  items: PracticeItem[];
  results: Record<string, Done>;
  mode: "lesson" | "mistakes";
  title: string;
  nextHref: string | null;
  roadNode: string | null;
  review: boolean;
  setReview: (v: boolean) => void;
  onRedo: () => void;
  locale: Locale;
  tr: (key: string) => string;
  explanation: (x: { explanationVi: string | null; explanationEn: string | null }) => string | null;
  rightText: (ex: Pick<Exercise, "type" | "options">, d: { answers: string[]; alreadyCorrect: boolean }) => string;
}) {
  const N = items.length;
  const right = items.filter(({ exercise }) => results[exercise.id]?.ok).length;
  return (
    <div className={cn(card, TAKE_COLUMN, "flex h-fit flex-col gap-4 p-5 sm:p-6")}>
      {N === 0 ? (
        <p className="text-muted-foreground">{tr("grammar.noQuestions")}</p>
      ) : (
        <>
          <h1 className="text-lg font-semibold">{tr("grammar.summary")}</h1>
          <p className="text-[26px] font-bold leading-[34px]">{fill(tr("grammar.score"), { x: right, n: N })}</p>
          {mode === "mistakes" && <p className="text-muted-foreground">{tr("grammar.fixedNote")}</p>}
        </>
      )}
      <div className="flex flex-wrap justify-end gap-2 max-sm:[&>*]:flex-1">
        {N > 0 && (
          <button type="button" aria-expanded={review} onClick={() => setReview(!review)} className={btnOutline}>
            {tr("grammar.review")}
          </button>
        )}
        {N > 0 && mode === "lesson" && (
          <button type="button" onClick={onRedo} className={btnOutline}>
            {tr("road.redo")}
          </button>
        )}
        {roadNode && mode === "lesson" ? null : mode === "mistakes" ? (
          <Link href="/ielts/grammar/mistakes" className={btnPrimary}>
            {tr("grammar.backToMistakes")}
          </Link>
        ) : nextHref ? (
          <Link href={nextHref} className={btnPrimary}>
            {tr("grammar.nextLesson")}
          </Link>
        ) : (
          <Link href="/ielts/grammar" className={btnPrimary}>
            {tr("grammar.backToGrammar")}
          </Link>
        )}
      </div>
      {roadNode && mode === "lesson" && N > 0 && <RoadFinish node={roadNode} locale={locale} title={title} className="border-t pt-4" />}
      {review && N > 0 && <PracticeReview items={items} results={results} tr={tr} explanation={explanation} rightText={rightText} />}
    </div>
  );
}
