"use client";

import { fill } from "@/shared/lib";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { DictationRun } from "../model/use-dictation-run";

export function SentenceBoxes({ d, locale }: { d: DictationRun; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { sentence, boxOf, graded, boxRefs, values, setValues, player, lastBox, positions, focusBox, check } = d;
  const onBoxKey = (k: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === " ") {
      e.preventDefault();
      if (k < positions.length - 1) focusBox(k + 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      check();
    }
  };
  return (
    <div lang="en" className="flex flex-wrap items-start gap-x-2 gap-y-3 text-lg leading-10">
      {sentence.pieces.map((piece, i) => {
        const k = boxOf.get(piece.word) ?? -1;
        if (k < 0)
          return (
            <span key={i}>
              {piece.lead}
              {piece.shown ?? ""}
              {piece.trail}
            </span>
          );
        const mark = graded ? graded.marks[k] : null;
        return (
          <span key={i} className="inline-grid grid-cols-[auto_auto_auto] items-start">
            <span>{piece.lead}</span>
            <input
              ref={(el) => {
                boxRefs.current[k] = el;
              }}
              value={values[k] ?? ""}
              readOnly={!!graded}
              onChange={(e) => {
                const v = e.target.value.replace(/\s/g, "");
                setValues((cur) => {
                  const copy = [...cur];
                  copy[k] = v;
                  return copy;
                });
                player.cancelReplays();
              }}
              onFocus={() => (lastBox.current = k)}
              onKeyDown={onBoxKey(k)}
              aria-label={fill(tr("dictation.box"), { n: k + 1 })}
              aria-invalid={mark === false || undefined}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              style={{ width: `${Math.max(3, piece.length + 1) + 1}ch` }}
              className={cn(
                "h-10 min-w-0 rounded-lg border border-input bg-card px-1.5 text-center text-base outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 max-md:h-11",
                mark === true && "border-success bg-success/10",
                mark === false && "border-destructive bg-destructive/10",
              )}
            />
            <span>{piece.trail}</span>
            {mark === false && (
              <small className="col-start-2 text-center text-xs font-semibold leading-4 text-success">{graded!.expected[k]}</small>
            )}
          </span>
        );
      })}
    </div>
  );
}
