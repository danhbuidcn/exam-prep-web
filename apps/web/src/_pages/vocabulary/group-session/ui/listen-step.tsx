"use client";

import { useCallback } from "react";
import { AudioBar } from "@/shared/ui";
import { useSavedState } from "@/shared/ui";
import { Button } from "@/shared/ui";
import { fill, playAnswerSound } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import type { GroupDetail } from "@/features/vocabulary";
import { say } from "@/features/vocabulary";
import { Feedback, NextRow } from "./mcq-step";
import { normalize } from "./group-steps";

const LISTEN_TRIES = 2;

export function ListenStep({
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
  const x = group.exercises.listen!;
  const [typed, setTyped] = useSavedState(`${id}:typed`, "", (saved): saved is string => typeof saved === "string");
  const [tries, setTries] = useSavedState(`${id}:tries`, 0, (saved): saved is number => Number.isInteger(saved));
  const [ok, setOk] = useSavedState<boolean | null>(`${id}:ok`, null, (saved): saved is boolean => typeof saved === "boolean");
  const finish = (right: boolean, firstTry: boolean) => {
    setOk(right);
    playAnswerSound(right);
    onResult(right && firstTry);
  };
  const check = () => {
    if (ok !== null || !typed.trim()) return;
    if (normalize(typed) === normalize(x.answer)) return finish(true, tries === 0);
    if (tries + 1 >= LISTEN_TRIES) return finish(false, false);
    setTries(tries + 1);
  };
  const giveUp = () => finish(false, false);
  const play = useCallback((rate: number) => say(x.say, "en-GB", rate), [x.say]);
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("wordGroups.s.listen")}</span>
      <p>{x.hintVi}</p>
      <AudioBar locale={locale} onPlay={play} />
      <input
        autoFocus
        value={typed}
        disabled={ok !== null}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && check()}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label={tr("wordGroups.s.typeHere")}
        placeholder={tr("wordGroups.s.typeHere")}
        className={cn(
          "h-12 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          ok === true && "border-success",
          (ok === false || (ok === null && tries > 0)) && "border-destructive",
        )}
      />
      {ok === null && tries > 0 && (
        <p role="status" className="text-sm font-medium text-destructive">
          {fill(tr("wordGroups.s.listenHint"), { first: x.answer.charAt(0), n: x.answer.length })}
        </p>
      )}
      {ok !== null && <Feedback ok={ok} answer={x.answer} locale={locale} />}
      {ok === null ? (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" className="h-11 rounded-2xl px-4" onClick={giveUp}>
            {tr("wordGroups.s.skip")}
          </Button>
          <Button className="h-11 rounded-2xl px-4 font-bold" disabled={!typed.trim()} onClick={check}>
            {tr(tries > 0 ? "wordGroups.s.retry" : "wordGroups.s.check")}
          </Button>
        </div>
      ) : (
        <NextRow label={tr("wordGroups.s.next")} onNext={onNext} />
      )}
    </section>
  );
}
