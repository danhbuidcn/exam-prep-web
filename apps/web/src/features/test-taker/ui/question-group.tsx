"use client";

import { Check, Flag, X } from "lucide-react";
import type { AttemptAnswer, TestGroup, TestQuestion } from "@exam-prep/shared";
import { gradeQuestion } from "@exam-prep/core/src/modules/mock-test/domain/scoring/bands";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

type Props = {
  group: TestGroup;
  locale: Locale;
  answers: Record<string, AttemptAnswer>;
  onAnswer: (questionId: string, value: string | string[]) => void;
  onFlag: (questionId: string) => void;
  checked: Set<string>;
  onCheck: (questionId: string) => void;
};

const inputClass =
  "h-12 rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";

export function QuestionGroup({ group, locale, answers, onAnswer, onFlag, checked, onCheck }: Props) {
  const tr = (key: string) => t(locale, key);
  const longLegend = group.options && group.options.length > 3;
  return (
    <section className="space-y-4">
      <p className="text-sm font-medium text-muted-foreground">{group.instructions}</p>
      {longLegend && (
        <ul className="grid gap-1 rounded-2xl bg-muted p-4 text-sm sm:grid-cols-2">
          {group.options!.map((o) => (
            <li key={o.key}>
              <span className="mr-2 inline-block w-6 font-semibold tabular-nums">{o.key}</span>
              {o.text}
            </li>
          ))}
        </ul>
      )}
      <ol className="space-y-4">
        {group.questions.map((q) => (
          <Question
            key={q.id}
            q={q}
            group={group}
            answer={answers[q.id]}
            {...{ onAnswer, onFlag, checked, onCheck, tr, longLegend: !!longLegend }}
          />
        ))}
      </ol>
    </section>
  );
}

function Question({
  q,
  group,
  answer,
  onAnswer,
  onFlag,
  checked,
  onCheck,
  tr,
  longLegend,
}: {
  q: TestQuestion;
  group: TestGroup;
  answer?: AttemptAnswer;
  longLegend: boolean;
  tr: (k: string) => string;
} & Pick<Props, "onAnswer" | "onFlag" | "checked" | "onCheck">) {
  const value = answer?.value;
  const selectCount = q.selectCount ?? 1;
  const label = selectCount > 1 ? `${q.number}–${q.number + selectCount - 1}` : String(q.number);
  const isChecked = checked.has(q.id);
  const hasKey = !!q.answers;
  const points =
    hasKey && isChecked
      ? gradeQuestion(
          { answers: selectCount > 1 ? q.answers.map((a) => [a]) : [q.answers], wordLimit: group.wordLimit, selectCount },
          value,
        )
      : null;
  const locked = isChecked;

  const body = q.choices ? (
    <Choices q={q} value={value} selectCount={selectCount} locked={locked} onAnswer={onAnswer} />
  ) : group.options ? (
    <OptionKeys group={group} q={q} value={value} locked={locked} onAnswer={onAnswer} compact={longLegend} />
  ) : (
    <TextInput q={q} value={typeof value === "string" ? value : ""} locked={locked} onAnswer={onAnswer} />
  );

  return (
    <li id={`q-${q.number}`} className={cn("scroll-mt-32 rounded-2xl border bg-card p-4", answer?.flagged && "border-warning border-l-4")}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 min-w-8 items-center justify-center rounded-full bg-primary/10 px-2 text-sm font-semibold tabular-nums text-primary-text">
          {label}
        </span>
        <div className="min-w-0 flex-1 space-y-3">
          <p className="text-base">{q.prompt}</p>
          {body}
          {points !== null && (
            <div className={cn("space-y-1 rounded-xl p-3 text-sm", points === selectCount ? "bg-success/10" : "bg-destructive/10")}>
              <p className="flex items-center gap-2 font-medium">
                {points === selectCount ? (
                  <Check className="size-4 text-success" aria-hidden />
                ) : (
                  <X className="size-4 text-destructive" aria-hidden />
                )}
                {tr("ieltsCorrectAnswer")}: {q.answers.join(" / ")}
              </p>
              {q.explanation && <p className="text-muted-foreground">{q.explanation}</p>}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onFlag(q.id)}
            aria-pressed={!!answer?.flagged}
            aria-label={tr("ieltsFlag")}
            className={cn(
              "flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2 text-xs",
              answer?.flagged ? "text-warning" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Flag className={cn("size-4", answer?.flagged && "fill-current")} aria-hidden />
            <span className="hidden sm:inline">{tr("ieltsFlagShort")}</span>
          </button>
          {hasKey && !isChecked && (
            <button type="button" onClick={() => onCheck(q.id)} className="h-11 rounded-full px-3 text-xs font-medium text-primary-text">
              {tr("ieltsCheck")}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

function TextInput({ q, value, locked, onAnswer }: { q: TestQuestion; value: string; locked: boolean; onAnswer: Props["onAnswer"] }) {
  return (
    <input
      type="text"
      value={value}
      disabled={locked}
      onChange={(e) => onAnswer(q.id, e.target.value)}
      aria-label={`${q.number}`}
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      className={cn(inputClass, "w-full max-w-md")}
    />
  );
}

function Choices({
  q,
  value,
  selectCount,
  locked,
  onAnswer,
}: {
  q: TestQuestion;
  value: AttemptAnswer["value"];
  selectCount: number;
  locked: boolean;
  onAnswer: Props["onAnswer"];
}) {
  const picked = Array.isArray(value) ? value : value ? [value] : [];
  const choose = (key: string) => {
    if (selectCount === 1) return onAnswer(q.id, key);
    const next = picked.includes(key) ? picked.filter((k) => k !== key) : [...picked, key];
    onAnswer(q.id, next.slice(-selectCount));
  };
  return (
    <div className="space-y-2" role={selectCount === 1 ? "radiogroup" : "group"}>
      {q.choices!.map((c) => {
        const on = picked.includes(c.key);
        return (
          <button
            key={c.key}
            type="button"
            disabled={locked}
            role={selectCount === 1 ? "radio" : "checkbox"}
            aria-checked={on}
            onClick={() => choose(c.key)}
            className={cn(
              "flex min-h-11 w-full items-start gap-3 rounded-2xl border-2 px-4 py-2 text-left",
              on ? "border-primary bg-primary/10" : "border-border",
            )}
          >
            <span className="font-semibold tabular-nums">{c.key}</span>
            <span>{c.text}</span>
          </button>
        );
      })}
    </div>
  );
}

function OptionKeys({
  group,
  q,
  value,
  locked,
  onAnswer,
  compact,
}: {
  group: TestGroup;
  q: TestQuestion;
  value: AttemptAnswer["value"];
  locked: boolean;
  onAnswer: Props["onAnswer"];
  compact: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      {group.options!.map((o) => {
        const on = value === o.key;
        return (
          <button
            key={o.key}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={locked}
            title={o.text}
            onClick={() => onAnswer(q.id, o.key)}
            className={cn(
              "h-11 min-w-11 rounded-full border-2 px-3 text-sm font-medium sm:px-4",
              on ? "border-primary bg-primary/10 text-primary-text" : "border-border",
            )}
          >
            {compact ? o.key : o.text}
          </button>
        );
      })}
    </div>
  );
}
