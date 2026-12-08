"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t, type Locale } from "@/lib/i18n";

/**
 * One wrong answer gets one more try before the answer shows (owner 2026-12-08, same rule as Q36c):
 * `wrong` = first answer was wrong, answer hidden · `again` = answering again · `late` = right on the retry · `shown` = answer revealed.
 * The score keeps the first answer; the retry is checked on the client against the answers the first check returned.
 */
export type RetryState = "none" | "wrong" | "again" | "late" | "shown";
export const RETRY_STATES: RetryState[] = ["none", "wrong", "again", "late", "shown"];

/** Retry state of the current question; a new question (`key`) starts clean. */
export function useRetry(key: unknown) {
  const [state, setState] = useState<RetryState>("none");
  useEffect(() => setState("none"), [key]);
  return useMemo(
    () => ({
      state,
      /** First check came back: wrong → hide the answer and offer a retry. */
      first: (ok: boolean) => setState(ok ? "none" : "wrong"),
      again: () => setState("again"),
      show: () => setState("shown"),
      /** The retry's answer: right → "late", wrong → reveal. */
      second: (ok: boolean) => setState(ok ? "late" : "shown"),
      /** The answer (and explanation) may be shown. */
      open: state === "none" || state === "late" || state === "shown",
    }),
    [state],
  );
}

const norm = (s: string) => s.normalize("NFC").toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"]+/g, " ").replace(/\s+/g, " ").trim();

/** Same answer as one of the accepted ones, ignoring case, spaces, curly quotes and end punctuation. */
export const sameAnswer = (given: string, answers: string[]) => answers.some((a) => norm(a) === norm(given));

/** "Not right yet" box with Retry and Show answer. */
export function RetryBox({ locale, onAgain, onShow }: { locale: Locale; onAgain: () => void; onShow: () => void }) {
  return (
    <div role="status" data-testid="retry-box" className="flex flex-col gap-2 rounded-2xl border border-destructive/40 bg-destructive/6 px-4 py-3">
      <p>
        <b className="text-destructive">{t(locale, "retry.wrong")}</b> {t(locale, "retry.hint")}
      </p>
      <div className="flex flex-wrap justify-end gap-2 max-sm:[&>*]:flex-1">
        <Button variant="ghost" className="h-11 rounded-2xl px-4" onClick={onShow}>
          <Eye aria-hidden /> {t(locale, "retry.show")}
        </Button>
        <Button className="h-11 rounded-2xl px-5 font-bold" autoFocus onClick={onAgain}>
          <RotateCcw aria-hidden /> {t(locale, "retry.again")}
        </Button>
      </div>
    </div>
  );
}
