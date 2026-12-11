"use client";

import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { chip, type SpeakingResultView } from "@/features/writing-speaking";
import { marked } from "./detail-parts";
import { PlayButton } from "./speaking-audio";

export type Answer = SpeakingResultView["answers"][number];
export type Result = NonNullable<SpeakingResultView["feedback"]>["result"];

export const graded = (a: Answer) => a.status === "transcribed";

export function SpeakingAnswers({
  answers,
  result,
  tab,
  mode,
  attemptId,
  issuesOf,
  numberOf,
  locale,
}: {
  answers: Answer[];
  result: Result;
  tab: string;
  mode: string;
  attemptId: string;
  issuesOf: (a: Answer) => { quote: string }[];
  numberOf: (i: { quote: string }) => number;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  return (
    <ol className="space-y-3">
      {answers.map((a) => {
        const better = result.better_answers.find((b) => b.answer_index === a.index)?.text;
        const lowConf = graded(a) && a.metrics?.confidence !== null && (a.metrics?.confidence ?? 1) < 0.6;
        return (
          <li key={a.index} className={cn("rounded-xl border p-3", lowConf && tab === "pronunciation" && "border-warning/50 bg-warning/8")}>
            <div className="flex items-start gap-2">
              {a.hasAudio && attemptId !== "sample" && <PlayButton attemptId={attemptId} index={a.index} locale={locale} />}
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">{fill(tr("writingSpeaking.answerN"), { n: a.index + 1 })}</p>
                <p className="font-medium">{a.question}</p>
              </div>
              {!graded(a) && <span className={cn(chip, "shrink-0 bg-muted text-muted-foreground")}>{tr("writingSpeaking.notGraded")}</span>}
            </div>
            {graded(a) ? (
              <p className="mt-2 text-[15px] leading-7">
                {mode === "better" ? (
                  <span className="text-success">{better ?? a.transcript}</span>
                ) : mode === "mark" ? (
                  marked(a.transcript ?? "", issuesOf(a), numberOf)
                ) : (
                  a.transcript
                )}
              </p>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">{tr(`writingSpeaking.status.${a.status}`)}</p>
            )}
            {lowConf && tab === "pronunciation" && <p className="mt-1 text-xs text-warning">{tr("writingSpeaking.lowConfidence")}</p>}
          </li>
        );
      })}
    </ol>
  );
}
