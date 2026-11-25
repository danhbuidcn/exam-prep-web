"use client";

import { Volume2 } from "lucide-react";
import type { PronAnswer, PronItem, PronLearnerItem } from "@exam-prep/core";
import { groupLetters, plainWord } from "@exam-prep/core/src/pronunciation/grade";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** What the learner has picked so far for one item. */
export type Draft = { sel: string | number | null; multi: number[]; place: (string | null)[]; pick: number | null; typed: string };
export const blankDraft = (item: PronLearnerItem): Draft => ({ sel: null, multi: [], place: (item.words ?? []).map(() => null), pick: null, typed: "" });

/** The server's answer to a check: the full item (answers included) and how it went. */
export type Checked = {
  correct: boolean;
  /** False when the recording could not be scored (no speech-to-text server): no feedback, no penalty. */
  counted: boolean;
  item: PronItem;
  audioUrl: string | null;
  skipped?: boolean;
  heard?: string | null;
  score?: number | null;
};

export function isReady(item: PronLearnerItem, draft: Draft): boolean {
  if (item.type === "group") return draft.multi.length > 0;
  if (item.type === "sort") return draft.place.every((p) => p != null);
  if (item.type === "say") return false;
  if (item.typed) return draft.typed.trim().length > 0;
  return draft.sel != null;
}

/** The draft in the shape the API grades. */
export function answerOf(item: PronLearnerItem, draft: Draft): PronAnswer {
  if (item.type === "group") return draft.multi;
  if (item.type === "sort") return draft.place.map((p) => p ?? "");
  if (item.typed) return draft.typed.trim();
  return draft.sel as string | number;
}

const slash = (ipa: string) => (ipa.startsWith("/") ? ipa : `/${ipa}/`);

/** The right answer as one line ("3 âm /θruː/", "o·u·g·h = /uː/"). `draft` narrows a sort item to the words placed wrong. */
export function answerText(locale: Locale, item: PronItem, draft?: Draft): string {
  switch (item.type) {
    case "count":
      return fill(t(locale, "pron.ansCount"), { n: String(item.answer), ipa: item.ipa ?? "" });
    case "group": {
      const part = item.parts?.[item.target ?? 0];
      return part ? `${part[0].split("").join("·")} = ${part[1]}` : "";
    }
    case "silent":
      return fill(t(locale, "pron.ansSilent"), { l: (item.silent ?? []).map((i) => item.word?.[i] ?? "").join(", "), ipa: item.ipa ?? "" });
    case "sort":
      return (item.words ?? [])
        .filter(([, bin], i) => !draft || draft.place[i] !== bin)
        .map(([word, bin]) => `${word} → ${slash(bin)}`)
        .join(" · ");
    case "stress":
      return `${(item.syllables ?? []).map((s, i) => (i === item.answer ? s.toUpperCase() : s)).join("·")} ${item.ipa ?? ""}`;
    case "pair": {
      const option = (item.options ?? []).find((o) => Array.isArray(o) && o[0] === item.answer) as [string, string] | undefined;
      return option ? `${option[0]} ${option[1]}` : String(item.answer);
    }
    case "context":
      return `${item.sentence?.[1] ?? ""} ${item.answer}`;
    case "ipa-word":
      return item.typed ? String(item.answer) : `${item.answer} ${item.ipa ?? ""}`;
    case "say":
      return `${plainWord(item.word ?? "")} ${item.ipa ?? ""}`;
    default:
      return String(item.answer ?? "");
  }
}

export function PlayButton({ url, label, big, locale, onPlay }: { url: string | null; label: string; big?: boolean; locale: Locale; onPlay: (url: string | null, rate?: number) => void }) {
  if (!url) return null;
  return (
    <span className="pn-plays">
      <button type="button" className={cn("pn-play", !big && "sm")} onClick={() => onPlay(url)} aria-label={fill(t(locale, "pron.listen"), { w: label })}>
        <Volume2 className={big ? "size-8" : "size-[22px]"} aria-hidden />
      </button>
      {big && (
        <button type="button" className="pn-slow" onClick={() => onPlay(url, 0.75)} aria-label={fill(t(locale, "pron.listenSlow"), { w: label })}>
          0.75×
        </button>
      )}
    </span>
  );
}

type StageProps = {
  item: PronLearnerItem;
  draft: Draft;
  checked: Checked | null;
  locale: Locale;
  onDraft: (draft: Draft) => void;
  onPlay: (url: string | null, rate?: number) => void;
  onSubmit: () => void;
  onPickFirst: () => void;
};

/** The task area of one item: word, letters, sentence, options, bins. The recording controls of `say` live in the lesson. */
export function ItemStage({ item, draft, checked, locale, onDraft, onPlay, onSubmit, onPickFirst }: StageProps) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const full = checked?.item ?? null;
  const done = checked != null;
  const audio = checked?.audioUrl ?? item.audioUrl;

  const option = (value: string, sub?: string) => {
    const on = draft.sel === value;
    const tone = full ? (value === full.answer ? "ok" : on ? "bad" : "dim") : null;
    return (
      <button key={value} type="button" className={cn("pn-o", tone)} aria-pressed={on} disabled={done} onClick={() => onDraft({ ...draft, sel: value })}>
        <b>{value}</b>
        {sub && <small>{sub}</small>}
      </button>
    );
  };
  const options = (ipa = false) => {
    const list = item.options ?? [];
    return (
      <div className={cn("pn-opts", list.length === 2 && "two", list.length === 3 && "three", ipa && "ipa")}>
        {list.map((o) => (Array.isArray(o) ? option(o[0], o[1]) : option(o)))}
      </div>
    );
  };
  const sentence = (blank: boolean) => {
    const [before, middle, after] = item.sentence ?? ["", "", ""];
    const shown = full ? String(full.answer) : typeof draft.sel === "string" ? draft.sel : null;
    return (
      <p className="pn-sent">
        {before}
        {blank ? <span className={cn("pn-blank", full && "on")}>{shown ?? " "}</span> : <b>{middle}</b>}
        {after}
      </p>
    );
  };

  switch (item.type) {
    case "count":
      return (
        <>
          <b className="pn-word">{item.word}</b>
          {full && <span className="pn-ipa">{full.ipa}</span>}
          {options()}
        </>
      );
    case "group":
    case "silent": {
      const letters = (item.word ?? "").split("");
      const right = full ? (item.type === "group" ? groupLetters(full) : (full.silent ?? [])) : [];
      return (
        <>
          <div className="pn-tiles" role="group" aria-label={tr("pron.lettersOf", { w: item.word ?? "" })}>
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
                    onDraft(item.type === "group" ? { ...draft, multi: on ? draft.multi.filter((v) => v !== i) : [...draft.multi, i] } : { ...draft, sel: i })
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
    case "hear-ipa":
      return (
        <>
          <PlayButton url={audio} label={tr("pron.listenWord")} big locale={locale} onPlay={onPlay} />
          {full?.reveal && <span className="pn-reveal">{full.reveal}</span>}
          {options(true)}
        </>
      );
    case "ipa-word":
      return (
        <>
          <b className="pn-ipa big">{item.ipa}</b>
          {full && <PlayButton url={checked?.audioUrl ?? null} label={String(full.answer)} locale={locale} onPlay={onPlay} />}
          {item.typed ? (
            <label className="pn-typ">
              <span className="sr-only">{tr("pron.typedLabel", { ipa: item.ipa ?? "" })}</span>
              <input
                className={cn("pn-inp", checked && (checked.correct ? "ok" : "bad"))}
                type="text"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder={tr("pron.typeHere")}
                value={draft.typed}
                disabled={done}
                autoFocus
                onChange={(e) => onDraft({ ...draft, typed: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && draft.typed.trim()) onSubmit();
                }}
                data-testid="pn-typed"
              />
            </label>
          ) : (
            options()
          )}
        </>
      );
    case "word-ipa":
      return (
        <>
          <b className="pn-word">{item.word}</b>
          {full && <PlayButton url={checked?.audioUrl ?? null} label={plainWord(item.word ?? "")} locale={locale} onPlay={onPlay} />}
          {options(true)}
        </>
      );
    case "pair":
      return (
        <>
          <PlayButton url={audio} label={tr("pron.listenWord")} big locale={locale} onPlay={onPlay} />
          {options()}
        </>
      );
    case "context":
      return (
        <>
          {sentence(false)}
          <PlayButton url={audio} label={tr("pron.listenSentence")} locale={locale} onPlay={onPlay} />
          {options(true)}
        </>
      );
    case "spell":
      return (
        <>
          <PlayButton url={audio} label={tr("pron.listenSentence")} big locale={locale} onPlay={onPlay} />
          {sentence(true)}
          {options()}
        </>
      );
    case "weak":
      return (
        <>
          <PlayButton url={audio} label={tr(item.count ? "pron.listenPhrase" : "pron.listenSentence")} big locale={locale} onPlay={onPlay} />
          {item.count ? <p className="pn-sent">{item.say}</p> : sentence(true)}
          {options()}
        </>
      );
    case "stress": {
      const syllables = item.syllables ?? [];
      return (
        <>
          <b className="pn-hint">{item.word}</b>
          <div className="pn-tiles syl" role="group" aria-label={tr("pron.syllables")}>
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
                  <button type="button" className={cn("pn-l pn-syl", tone)} aria-pressed={on} disabled={done} onClick={() => onDraft({ ...draft, sel: i })}>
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
    case "sort": {
      const words = item.words ?? [];
      const bins = item.bins ?? [];
      const binOf = new Map((full?.words ?? []).map(([, b], i) => [i, b] as const));
      const bank = words.map((word, i) =>
        draft.place[i] == null ? (
          <button key={i} type="button" className="pn-chip" aria-pressed={draft.pick === i} onClick={() => onDraft({ ...draft, pick: draft.pick === i ? null : i })}>
            {word}
          </button>
        ) : null,
      );
      const put = (bin: string) => {
        if (done) return;
        if (draft.pick == null) return onPickFirst();
        const place = [...draft.place];
        place[draft.pick] = bin;
        onDraft({ ...draft, place, pick: null });
      };
      return (
        <>
          <div className="pn-bank" aria-label={tr("pron.bank")}>
            {bank.some(Boolean) ? bank : !done && <span className="pn-hintline">{tr("pron.bankEmpty")}</span>}
          </div>
          <div className="pn-bins">
            {bins.map((bin) => (
              <div
                key={bin}
                className={cn("pn-bin", draft.pick != null && !done && "can")}
                role="button"
                tabIndex={0}
                aria-label={tr("pron.bin", { b: slash(bin) })}
                onClick={() => put(bin)}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    put(bin);
                  }
                }}
              >
                <span className="pn-bin-h">{slash(bin)}</span>
                {words.map((word, i) => {
                  if (draft.place[i] !== bin) return null;
                  const right = binOf.get(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      className={cn("pn-chip in", full && (right === bin ? "ok" : "bad"))}
                      disabled={done}
                      onClick={(e) => {
                        e.stopPropagation();
                        const place = [...draft.place];
                        place[i] = null;
                        onDraft({ ...draft, place });
                      }}
                    >
                      {word}
                      {full && right !== bin && right && <small>→ {slash(right)}</small>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      );
    }
    case "say":
      return (
        <>
          <b className="pn-word">{item.word}</b>
          <span className="pn-ipa">{item.ipa}</span>
          {audio && (
            <button type="button" className="pn-btn out sm" onClick={() => onPlay(audio)}>
              <Volume2 className="size-4" aria-hidden />
              {tr("pron.sample")}
            </button>
          )}
        </>
      );
  }
}

/** Instruction above the task. */
export function promptOf(locale: Locale, item: PronLearnerItem): string {
  switch (item.type) {
    case "group":
      return fill(t(locale, "pron.prompt.group"), { s: item.sound ?? "" });
    case "hear-ipa":
    case "sort":
      return item.prompt ?? "";
    case "ipa-word":
      return t(locale, item.typed ? "pron.prompt.ipaWordTyped" : "pron.prompt.ipaWord");
    case "word-ipa":
      return t(locale, "pron.prompt.wordIpa");
    case "weak":
      return t(locale, item.count ? "pron.prompt.weakCount" : "pron.prompt.weak");
    default:
      return t(locale, `pron.prompt.${item.type}`);
  }
}
