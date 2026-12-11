"use client";

import { Check, Minus, Sparkles } from "lucide-react";
import type { ShortWritingView } from "@exam-prep/core";
import { countWords } from "@exam-prep/core/src/modules/writing-speaking/domain/text";
import {
  PARAGRAPH_MAX_WORDS,
  PARAGRAPH_MIN_WORDS,
  SENTENCES_NEEDED,
  longSentences,
} from "@exam-prep/core/src/modules/writing-speaking/domain/short-text";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { Save, hm } from "../model/use-short-writing";

export function Editor({
  data,
  text,
  onChange,
  onBlur,
  save,
  locale,
  grammar,
}: {
  data: ShortWritingView;
  text: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  save: Save;
  locale: Locale;
  grammar: string;
}) {
  const tr = (key: string) => t(locale, key);
  const mode = data.mode;
  const words = countWords(text);
  const sentences = longSentences(text);
  const need =
    mode === "sentence"
      ? sentences < SENTENCES_NEEDED
        ? fill(tr("shortWriting.needSentences"), { n: SENTENCES_NEEDED - sentences })
        : ""
      : words < PARAGRAPH_MIN_WORDS
        ? fill(tr("shortWriting.needWords"), { n: PARAGRAPH_MIN_WORDS - words })
        : words > PARAGRAPH_MAX_WORDS
          ? tr("shortWriting.tooLong")
          : "";
  const reqs: { label: string; ok: boolean | null }[] =
    mode === "sentence"
      ? [
          { label: tr("shortWriting.req.sentences"), ok: sentences >= SENTENCES_NEEDED },
          { label: fill(tr("shortWriting.req.grammar"), { grammar }), ok: null },
        ]
      : [
          { label: tr("shortWriting.req.words"), ok: words >= PARAGRAPH_MIN_WORDS && words <= PARAGRAPH_MAX_WORDS },
          { label: tr("shortWriting.req.topic"), ok: null },
          { label: tr("shortWriting.req.support"), ok: null },
          { label: tr("shortWriting.req.conclusion"), ok: null },
          { label: fill(tr("shortWriting.req.grammar"), { grammar }), ok: null },
        ];
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <section aria-label={tr("writingSpeaking.promptLabel")} className="border-b p-4 sm:p-6 md:w-[42%] md:border-b-0 md:border-r">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {fill(tr("shortWriting.cap"), { unit: data.unit, grammar })}
        </p>
        <h1 className="mt-2 text-lg font-bold leading-snug" data-testid="sw-prompt">
          {tr(`shortWriting.prompt.u${data.unit}v${data.variant}`)}
        </h1>
        <ul className="mt-4 space-y-2">
          {reqs.map((r) => (
            <li key={r.label} className={cn("flex items-start gap-2 text-sm", r.ok && "text-success")}>
              {r.ok === null ? (
                <Sparkles className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              ) : r.ok ? (
                <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
              ) : (
                <Minus className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              )}
              <span className="flex-1">{r.label}</span>
              {r.ok === null && <small className="shrink-0 text-xs text-muted-foreground">{tr("shortWriting.aiChecks")}</small>}
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-muted px-3 py-2.5 text-sm text-muted-foreground">{tr(`shortWriting.hint.${mode}`)}</p>
      </section>
      <section aria-label={tr(`shortWriting.title.${mode}`)} className="flex flex-1 flex-col gap-2 p-4 sm:p-6">
        <textarea
          value={text}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={tr(`shortWriting.placeholder.${mode}`)}
          aria-label={tr(`shortWriting.title.${mode}`)}
          spellCheck={false}
          data-testid="sw-text"
          className={cn(
            "flex-1 resize-none rounded-2xl border bg-card p-4 text-[15px] leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
            mode === "sentence" ? "min-h-[40vh]" : "min-h-[50vh]",
          )}
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold tabular-nums" data-testid="sw-count">
            {mode === "sentence"
              ? fill(tr("shortWriting.count.sentence"), { w: words, n: Math.min(sentences, 9) })
              : fill(tr("shortWriting.count.paragraph"), { w: words })}
          </span>
          {need && <span className="text-warning">{need}</span>}
          <span aria-live="polite" className={cn("ml-auto text-muted-foreground", save.state === "offline" && "text-destructive")}>
            {save.state === "offline"
              ? tr("writingSpeaking.offline")
              : save.state === "saving"
                ? tr("writingSpeaking.saving")
                : save.at
                  ? fill(tr("writingSpeaking.savedAt"), { t: hm(save.at) })
                  : tr("shortWriting.autosave")}
          </span>
        </div>
      </section>
    </div>
  );
}
