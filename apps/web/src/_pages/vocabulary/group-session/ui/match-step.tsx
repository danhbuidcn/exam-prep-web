"use client";

import { useEffect, useState } from "react";
import { useSavedState } from "@/shared/ui";
import { Button } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import { cn, playAnswerSound } from "@/shared/lib";
import type { GroupDetail } from "@/features/vocabulary";

export function MatchStep({
  id,
  group,
  locale,
  onResult,
  onNext,
}: {
  id: string;
  group: GroupDetail;
  locale: Locale;
  onResult: (ok: boolean) => void;
  onNext: () => void;
}) {
  const tr = (key: string) => t(locale, key);
  const { words, definitions, match } = group.match;
  const [selected, setSelected] = useState<number | null>(null);
  const [matched, setMatched] = useSavedState<number[]>(
    `${id}:matched`,
    [],
    (saved): saved is number[] => Array.isArray(saved) && saved.every((w) => Number.isInteger(w) && w >= 0 && w < words.length),
  );
  const [wrong, setWrong] = useState<number | null>(null);
  const [mistake, setMistake] = useSavedState(`${id}:mistake`, false, (saved): saved is boolean => typeof saved === "boolean");
  const complete = matched.length === words.length;
  const usedDefs = new Set(matched.map((w) => match[w]));
  const leftRows = [...matched, ...words.map((_, i) => i).filter((i) => !matched.includes(i))];
  const rightRows = [...matched.map((w) => match[w]), ...definitions.map((_, i) => i).filter((i) => !usedDefs.has(i))];

  useEffect(() => {
    if (complete) onResult(!mistake);
  }, [complete, mistake, onResult]);

  const pickDefinition = (d: number) => {
    if (selected === null || usedDefs.has(d)) return;
    playAnswerSound(match[selected] === d);
    if (match[selected] === d) {
      setMatched([...matched, selected]);
      setSelected(null);
      setWrong(null);
    } else {
      setMistake(true);
      setWrong(d);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-bold">{tr("wordGroups.s.match")}</h2>
        <p className="text-sm text-muted-foreground">{tr("wordGroups.s.matchHint")}</p>
      </div>
      <ul className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 sm:grid-cols-[minmax(0,180px)_1fr] sm:gap-3">
        {leftRows.map((word, row) => {
          const done = row < matched.length;
          const definition = rightRows[row];
          return (
            <li key={word} className="contents">
              <button
                type="button"
                disabled={done}
                aria-pressed={selected === word}
                onClick={() => {
                  setSelected(word);
                  setWrong(null);
                }}
                className={cn(
                  "flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left font-semibold",
                  selected === word ? "border-primary bg-primary/10" : "bg-card hover:bg-muted",
                  done && "border-success bg-success/12",
                )}
              >
                {done && (
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-xs text-white" aria-hidden>
                    {row + 1}
                  </span>
                )}
                <span className="min-w-0 break-words">{words[word]}</span>
              </button>
              <button
                type="button"
                disabled={done || selected === null}
                onClick={() => pickDefinition(definition)}
                className={cn(
                  "flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm",
                  done ? "border-success bg-success/12" : "bg-card hover:bg-muted",
                  wrong === definition && "border-destructive bg-destructive/10",
                )}
              >
                {done && (
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-xs text-white" aria-hidden>
                    {row + 1}
                  </span>
                )}
                <span className="min-w-0 break-words">{definitions[definition]}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <p role="status" className={cn("text-sm font-medium", complete ? "text-success" : "text-destructive")}>
          {complete ? tr("wordGroups.s.matchDone") : wrong !== null ? tr("wordGroups.s.matchWrong") : ""}
        </p>
        <Button size="form" className="rounded-2xl font-bold" disabled={!complete} onClick={onNext} autoFocus>
          {tr("wordGroups.s.next")}
        </Button>
      </div>
    </section>
  );
}
