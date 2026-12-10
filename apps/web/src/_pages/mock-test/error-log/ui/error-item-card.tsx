import Link from "next/link";
import type { ErrorItem } from "@exam-prep/core";
import type { ErrorReason } from "@exam-prep/shared";
import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { ReasonPicker } from "./reason-picker";

const CHIP: Record<ErrorReason, string> = {
  time_out: "bg-destructive/10 text-destructive",
  unknown_word: "bg-warning/15 text-warning",
  trap: "bg-sky-600/10 text-sky-700 dark:text-sky-300",
  paraphrase: "bg-violet-600/10 text-violet-700 dark:text-violet-300",
};

export function ErrorItemCard({ item, locale }: { item: ErrorItem; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <li className="space-y-3 rounded-2xl border bg-card p-4">
      <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary-text">
          {tr(item.skill === "reading" ? "ieltsReading" : "ieltsListening")}
        </span>
        {item.groupType.replace(/_/g, " ")} · {item.testTitle} · {new Date(item.submittedAt).toLocaleDateString(locale)}
      </p>
      <p>
        <span className="font-semibold">{fill(tr("errQuestion"), { n: item.number })}.</span> {item.prompt}
      </p>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <p>
          <span className="block text-xs text-muted-foreground">{tr("ieltsYourAnswer")}</span>
          <span className="font-semibold text-destructive">{item.given || tr("ieltsBlank")}</span>
        </p>
        <p>
          <span className="block text-xs text-muted-foreground">{tr("ieltsCorrectAnswer")}</span>
          <span className="font-semibold text-success">{item.correct}</span>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("rounded-full px-3 py-1 text-xs font-medium", CHIP[item.reason])}>
          {tr(`errReason_${item.reason}`)}
          {item.auto ? ` · ${tr("errAuto")}` : ""}
        </span>
        <ReasonPicker attemptId={item.attemptId} questionId={item.questionId} current={item.reason} auto={item.auto} locale={locale} />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {item.explanation && (
          <details>
            <summary className="cursor-pointer text-primary-text">{tr("ieltsWhy")}</summary>
            <p className="mt-2 text-muted-foreground">{item.explanation}</p>
            {item.evidence && (
              <p className="mt-2">
                <mark className="rounded bg-hl-green px-1 text-foreground">{item.evidence}</mark>
              </p>
            )}
          </details>
        )}
        <Link className="text-primary-text" href={`/ielts/${item.skill}/${item.testId}/result?attempt=${item.attemptId}`}>
          {tr("errViewAttempt")}
        </Link>
        <Link className="text-primary-text" href={`/ielts/${item.skill}/${item.testId}`}>
          {tr("errOpenTest")}
        </Link>
      </div>
    </li>
  );
}
