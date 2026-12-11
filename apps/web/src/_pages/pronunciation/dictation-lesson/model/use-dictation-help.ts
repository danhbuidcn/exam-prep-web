"use client";

import { toast } from "sonner";
import { learningApiAction } from "@/shared/api";
import { t, type Locale } from "@exam-prep/i18n";
import type { DictationRun } from "./use-dictation-run";

export function useDictationHelp(d: DictationRun, locale: Locale) {
  const tr = (key: string) => t(locale, key);
  const {
    graded,
    pending,
    lastBox,
    positions,
    values,
    run,
    ensureAttempt,
    index,
    setValues,
    focusBox,
    revealed,
    setRevealed,
    summary,
    setSavedWrong,
    title,
  } = d;

  const hint = () => {
    if (graded || pending) return;
    let k = lastBox.current;
    if (k === null || k >= positions.length) k = positions.findIndex((_, x) => !values[x]?.trim());
    if (k < 0) return void toast(tr("dictation.hintPickBox"));
    const box = k;
    run(async () => {
      try {
        const { letter } = await learningApiAction<{ letter: string }>("POST", `/ielts/dictation/attempts/${await ensureAttempt()}/hint`, {
          index,
          box,
        });
        setValues((cur) => {
          const copy = [...cur];
          copy[box] = letter;
          return copy;
        });
        focusBox(box);
      } catch {
        toast.error(tr("dictation.failed"));
      }
    });
  };

  const reveal = () => {
    if (revealed !== null) return setRevealed(null);
    run(async () => {
      try {
        const { text } = await learningApiAction<{ text: string }>("POST", `/ielts/dictation/attempts/${await ensureAttempt()}/reveal`, {
          index,
        });
        setRevealed(text);
      } catch {
        toast.error(tr("dictation.failed"));
      }
    });
  };

  const saveWrong = () =>
    run(async () => {
      if (!summary) return;
      const results = await Promise.allSettled(
        summary.wrongWords.map((text) =>
          learningApiAction("POST", "/ielts/vocab/words", { kind: "word", text, source: "dictation", sourceTitle: title }),
        ),
      );
      if (results.some((r) => r.status === "fulfilled")) {
        setSavedWrong(true);
        toast.success(tr("dictation.savedWrong"));
      } else toast.error(tr("dictation.failed"));
    });

  return { hint, reveal, saveWrong };
}
