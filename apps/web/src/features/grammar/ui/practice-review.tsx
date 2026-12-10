import { cn } from "@/shared/lib";
import { answerText, type Exercise } from "./grammar-shared";
import type { Done } from "../model/use-practice-run";

type Answers = { answers: string[]; alreadyCorrect: boolean; explanationVi: string | null; explanationEn: string | null };

export function PracticeReview({
  items,
  results,
  tr,
  explanation,
  rightText,
}: {
  items: { exercise: Exercise }[];
  results: Record<string, Done>;
  tr: (key: string) => string;
  explanation: (x: Answers) => string | null;
  rightText: (ex: Pick<Exercise, "type" | "options">, d: Answers) => string;
}) {
  return (
    <ul className="divide-y border-t">
      {items.map(({ exercise: x }) => {
        const d = results[x.id];
        const ok = Boolean(d?.ok);
        const answers = d ?? {
          answers: x.answers ?? [],
          alreadyCorrect: Boolean(x.alreadyCorrect),
          explanationVi: x.explanationVi ?? null,
          explanationEn: x.explanationEn ?? null,
        };
        return (
          <li key={x.id} className="flex gap-3 py-3">
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
                ok ? "bg-success/15 text-success" : "bg-destructive/12 text-destructive",
              )}
            >
              {ok ? "✓" : "✕"}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5 break-words">
              <span>{x.prompt}</span>
              {d && !ok && d.answer && <s className="text-sm text-destructive">{answerText(x, d.answer, tr("grammar.alreadyCorrect"))}</s>}
              {(answers.answers.length > 0 || answers.alreadyCorrect) && (
                <span className="text-sm text-muted-foreground">
                  {tr("grammar.answerIs")} <b className="text-success">{rightText(x, answers)}</b>
                </span>
              )}
              {!ok && explanation(answers) && <span className="text-sm text-muted-foreground">{explanation(answers)}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
