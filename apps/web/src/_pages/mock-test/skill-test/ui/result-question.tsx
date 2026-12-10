import type { TestQuestion } from "@exam-prep/shared";
import { cn } from "@/shared/lib";

const show = (value: unknown, blank: string) =>
  Array.isArray(value) ? (value.length ? value.join(", ") : blank) : typeof value === "string" && value.trim() ? value : blank;

type Props = { q: TestQuestion; ok: boolean; given: unknown; tr: (key: string) => string };

export function ResultQuestion({ q, ok, given, tr }: Props) {
  return (
    <li className={cn("space-y-2 rounded-2xl border bg-card p-4", ok ? "border-success/40" : "border-destructive/40")}>
      <p className="flex gap-3">
        <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-primary/10 px-2 text-sm font-semibold tabular-nums text-primary-text">
          {q.number}
        </span>
        <span>{q.prompt}</span>
      </p>
      <p className="text-sm">
        <span className="text-muted-foreground">{tr("ieltsYourAnswer")}: </span>
        <span className={ok ? "font-medium text-success" : "font-medium text-destructive"}>{show(given, tr("ieltsBlank"))}</span>
        {!ok && (
          <>
            <span className="ml-4 text-muted-foreground">{tr("ieltsCorrectAnswer")}: </span>
            <span className="font-medium text-success">{q.answers.join(" / ")}</span>
          </>
        )}
      </p>
      {q.explanation && (
        <details className="text-sm">
          <summary className="cursor-pointer text-primary-text">{tr("ieltsWhy")}</summary>
          <p className="mt-2 text-muted-foreground">{q.explanation}</p>
          {q.evidenceSpan && (
            <p className="mt-2">
              <span className="text-muted-foreground">{tr("ieltsShowEvidence")}: </span>
              <mark className="rounded bg-hl-green px-1 text-foreground">{q.evidenceSpan.text}</mark>
            </p>
          )}
        </details>
      )}
    </li>
  );
}
