"use client";

import { Volume2 } from "lucide-react";
import type { PronLearnerItem } from "@exam-prep/core";
import { plainWord } from "@exam-prep/core/src/modules/pronunciation/domain/grade";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { Checked, Draft } from "../model/item-draft";
import { PlayButton } from "./play-button";
import { LetterStage, SyllableStage } from "./letter-stages";
import { SortStage } from "./sort-stage";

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

export function ItemStage({ item, draft, checked, locale, onDraft, onPlay, onSubmit, onPickFirst }: StageProps) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const full = checked?.item ?? null;
  const done = checked != null;
  const audio = checked?.audioUrl ?? item.audioUrl;

  const option = (value: string, sub?: string) => {
    const on = draft.sel === value;
    const tone = full ? (value === full.answer ? "ok" : on ? "bad" : "dim") : null;
    return (
      <button
        key={value}
        type="button"
        className={cn("pn-o", tone)}
        aria-pressed={on}
        disabled={done}
        onClick={() => onDraft({ ...draft, sel: value })}
      >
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
    case "silent":
      return <LetterStage item={item} draft={draft} checked={checked} locale={locale} onDraft={onDraft} />;
    case "hear-ipa":
      return (
        <>
          <PlayButton url={audio} label={tr("pronunciation.listenWord")} big locale={locale} onPlay={onPlay} />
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
              <span className="sr-only">{tr("pronunciation.typedLabel", { ipa: item.ipa ?? "" })}</span>
              <input
                className={cn("pn-inp", checked && (checked.correct ? "ok" : "bad"))}
                type="text"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder={tr("pronunciation.typeHere")}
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
          <PlayButton url={audio} label={tr("pronunciation.listenWord")} big locale={locale} onPlay={onPlay} />
          {options()}
        </>
      );
    case "context":
      return (
        <>
          {sentence(false)}
          <PlayButton url={audio} label={tr("pronunciation.listenSentence")} locale={locale} onPlay={onPlay} />
          {options(true)}
        </>
      );
    case "spell":
      return (
        <>
          <PlayButton url={audio} label={tr("pronunciation.listenSentence")} big locale={locale} onPlay={onPlay} />
          {sentence(true)}
          {options()}
        </>
      );
    case "weak":
      return (
        <>
          <PlayButton
            url={audio}
            label={tr(item.count ? "pronunciation.listenPhrase" : "pronunciation.listenSentence")}
            big
            locale={locale}
            onPlay={onPlay}
          />
          {item.count ? <p className="pn-sent">{item.say}</p> : sentence(true)}
          {options()}
        </>
      );
    case "stress":
      return <SyllableStage item={item} draft={draft} checked={checked} locale={locale} onDraft={onDraft} onPlay={onPlay} />;
    case "sort":
      return <SortStage item={item} draft={draft} checked={checked} locale={locale} onDraft={onDraft} onPickFirst={onPickFirst} />;
    case "say":
      return (
        <>
          <b className="pn-word">{item.word}</b>
          <span className="pn-ipa">{item.ipa}</span>
          {audio && (
            <button type="button" className="pn-btn out sm" onClick={() => onPlay(audio)}>
              <Volume2 className="size-4" aria-hidden />
              {tr("pronunciation.sample")}
            </button>
          )}
        </>
      );
  }
}
