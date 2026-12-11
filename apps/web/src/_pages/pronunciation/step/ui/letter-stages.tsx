"use client";

import type { PronLearnerItem } from "@exam-prep/core";
import { groupLetters, plainWord } from "@exam-prep/core/src/modules/pronunciation/domain/grade";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { Checked, Draft } from "../model/item-draft";
import { PlayButton } from "./play-button";

export function LetterStage({
  item,
  draft,
  checked,
  locale,
  onDraft,
}: {
  item: PronLearnerItem;
  draft: Draft;
  checked: Checked | null;
  locale: Locale;
  onDraft: (draft: Draft) => void;
}) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const full = checked?.item ?? null;
  const done = checked != null;
  const letters = (item.word ?? "").split("");
  const right = full ? (item.type === "group" ? groupLetters(full) : (full.silent ?? [])) : [];
  return (
    <>
      <div className="pn-tiles" role="group" aria-label={tr("pronunciation.lettersOf", { w: item.word ?? "" })}>
        {letters.map((ch, i) => {
          const on = item.type === "group" ? draft.multi.includes(i) : draft.sel === i;
          const tone = full ? (right.includes(i) ? (item.type === "silent" ? "ok mute" : "ok") : on ? "bad" : "dim") : null;
          return (
            <button
              key={i}
              type="button"
              className={cn("pn-l", tone)}
              aria-pressed={on}
              disabled={done}
              onClick={() =>
                onDraft(
                  item.type === "group"
                    ? { ...draft, multi: on ? draft.multi.filter((v) => v !== i) : [...draft.multi, i] }
                    : { ...draft, sel: i },
                )
              }
            >
              {ch}
            </button>
          );
        })}
      </div>
      {full && item.type === "group" && (
        <div className="pn-split">
          {(full.parts ?? []).map(([letters_, sound], i) => (
            <span key={i} className={cn("pn-sp", i === full.target && "on")}>
              <b>{letters_}</b>
              <small>{sound}</small>
            </span>
          ))}
        </div>
      )}
      {full && item.type === "silent" && <span className="pn-ipa">{full.ipa}</span>}
    </>
  );
}

export function SyllableStage({
  item,
  draft,
  checked,
  locale,
  onDraft,
  onPlay,
}: {
  item: PronLearnerItem;
  draft: Draft;
  checked: Checked | null;
  locale: Locale;
  onDraft: (draft: Draft) => void;
  onPlay: (url: string | null, rate?: number) => void;
}) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const full = checked?.item ?? null;
  const done = checked != null;
  const syllables = item.syllables ?? [];
  return (
    <>
      <b className="pn-hint">{item.word}</b>
      <div className="pn-tiles syl" role="group" aria-label={tr("pronunciation.syllables")}>
        {syllables.map((syllable, i) => {
          const on = draft.sel === i;
          const tone = full ? (i === full.answer ? "ok" : on ? "bad" : "dim") : null;
          return (
            <span key={i} className="contents">
              {i > 0 && (
                <span className="pn-dot" aria-hidden>
                  ·
                </span>
              )}
              <button
                type="button"
                className={cn("pn-l pn-syl", tone)}
                aria-pressed={on}
                disabled={done}
                onClick={() => onDraft({ ...draft, sel: i })}
              >
                {full && i === full.answer ? syllable.toUpperCase() : syllable}
              </button>
            </span>
          );
        })}
      </div>
      {full && <span className="pn-ipa">{full.ipa}</span>}
      {full && <PlayButton url={checked?.audioUrl ?? null} label={plainWord(item.word ?? "")} locale={locale} onPlay={onPlay} />}
    </>
  );
}
