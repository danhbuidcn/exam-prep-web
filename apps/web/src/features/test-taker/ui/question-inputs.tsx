"use client";

import type { AttemptAnswer, TestGroup, TestQuestion } from "@exam-prep/shared";
import { cn } from "@/shared/lib";

export type OnAnswer = (questionId: string, value: string | string[]) => void;

const inputClass =
  "h-12 rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";

export function TextInput({ q, value, locked, onAnswer }: { q: TestQuestion; value: string; locked: boolean; onAnswer: OnAnswer }) {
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

export function Choices({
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
  onAnswer: OnAnswer;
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

export function OptionKeys({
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
  onAnswer: OnAnswer;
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
