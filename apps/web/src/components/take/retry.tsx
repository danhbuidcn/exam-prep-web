"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t, type Locale } from "@exam-prep/i18n";

export type RetryState = "none" | "wrong" | "again" | "late" | "shown";
export const RETRY_STATES: RetryState[] = ["none", "wrong", "again", "late", "shown"];

export function useRetry(key: unknown) {
  const [state, setState] = useState<RetryState>("none");
  useEffect(() => setState("none"), [key]);
  return useMemo(
    () => ({
      state,
      first: (ok: boolean) => setState(ok ? "none" : "wrong"),
      again: () => setState("again"),
      show: () => setState("shown"),
      second: (ok: boolean) => setState(ok ? "late" : "shown"),
      open: state === "none" || state === "late" || state === "shown",
    }),
    [state],
  );
}

const norm = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.,!?;:"]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const sameAnswer = (given: string, answers: string[]) => answers.some((a) => norm(a) === norm(given));

export function RetryBox({ locale, onAgain, onShow }: { locale: Locale; onAgain: () => void; onShow: () => void }) {
  return (
    <div
      role="status"
      data-testid="retry-box"
      className="flex flex-col gap-2 rounded-2xl border border-destructive/40 bg-destructive/6 px-4 py-3"
    >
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
