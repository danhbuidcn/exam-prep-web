"use client";

import { Check, Info, Sparkles, X } from "lucide-react";
import type { ShortResult } from "@exam-prep/core";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { card, chip } from "@/features/writing-speaking";

function Marked({ text, fixes }: { text: string; fixes: ShortResult["sentences"][number]["fixes"] }) {
  const parts: React.ReactNode[] = [];
  let rest = text;
  let key = 0;
  for (const f of fixes) {
    const at = rest.indexOf(f.from);
    if (at < 0) continue;
    parts.push(rest.slice(0, at));
    parts.push(
      <del key={key++} className="rounded-[3px] bg-destructive/12 px-0.5 text-destructive">
        {f.from}
      </del>,
      <ins key={key++} className="ml-[3px] rounded-[3px] bg-success/14 px-[3px] font-semibold text-success no-underline">
        {f.to}
      </ins>,
    );
    rest = rest.slice(at + f.from.length);
  }
  parts.push(rest);
  return <>{parts}</>;
}

export function Result({
  result,
  mode,
  title,
  wordCount,
  locale,
}: {
  result: ShortResult;
  mode: "sentence" | "paragraph";
  title: string;
  wordCount: number;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const errors = result.sentences.reduce((n, s) => n + s.fixes.length, 0);
  const toFix = result.sentences.filter((s) => s.fixes.length).length;
  const structure = mode === "paragraph" ? (result.structure ?? []) : [];
  const okParts = structure.filter((p) => p.ok).length;
  return (
    <>
      <section className={cn(card, "flex items-start gap-4 md:items-center")}>
        <div
          className="flex size-[68px] shrink-0 items-center justify-center gap-px rounded-full border-4 border-primary md:size-[84px]"
          aria-label={fill(tr("shortWriting.scoreLabel"), { n: result.score })}
        >
          <b className="text-2xl tabular-nums md:text-[30px]">{result.score}</b>
          <small className="mt-2 text-xs text-muted-foreground">/10</small>
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-bold">{fill(tr("shortWriting.done"), { title })}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{result.summary}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={cn(chip, "border-success/40 text-success")}>
              {mode === "sentence"
                ? fill(tr("shortWriting.chip.sentences"), { n: result.sentences.length })
                : fill(tr("shortWriting.chip.words"), { n: wordCount })}
            </span>
            <span className={cn(chip, errors ? "border-warning/40 text-warning" : "border-success/40 text-success")}>
              {errors ? fill(tr("shortWriting.chip.errors"), { n: errors }) : tr("shortWriting.chip.noErrors")}
            </span>
            {structure.length > 0 && (
              <span
                className={cn(chip, okParts === structure.length ? "border-success/40 text-success" : "border-warning/40 text-warning")}
              >
                {fill(tr("shortWriting.chip.structure"), { x: okParts })}
              </span>
            )}
          </div>
        </div>
      </section>
      {structure.length > 0 && (
        <section className={card}>
          <h2 className="font-bold">{tr("shortWriting.structure")}</h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {structure.map((p) => (
              <li
                key={p.part}
                className={cn(
                  "grid grid-cols-[auto_1fr] items-center gap-x-2 rounded-xl px-3 py-2.5 text-sm",
                  p.ok ? "bg-muted" : "bg-warning/12",
                )}
              >
                {p.ok ? <Check className="size-4 text-success" aria-hidden /> : <X className="size-4 text-warning" aria-hidden />}
                <b className="font-semibold">{tr(`shortWriting.part.${p.part}`)}</b>
                {p.note && <small className="col-start-2 text-xs text-muted-foreground">{p.note}</small>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className={card}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold">{tr("shortWriting.perSentence")}</h2>
          {toFix > 0 && <span className={cn(chip, "text-muted-foreground")}>{fill(tr("shortWriting.toFix"), { n: toFix })}</span>}
        </div>
        <ol className="mt-3 flex flex-col" data-testid="sw-sentences">
          {result.sentences.map((s, i) => {
            const fix = s.fixes.length > 0;
            return (
              <li key={i} className="flex gap-3 border-t py-3.5 first:border-t-0 first:pt-1">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                    fix ? "bg-warning/20 text-warning" : "bg-success/20 text-success",
                  )}
                  aria-label={fill(tr(fix ? "shortWriting.sentenceFix" : "shortWriting.sentenceOk"), { n: i + 1 })}
                >
                  {fix ? i + 1 : <Check className="size-3.5" aria-hidden />}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-2 text-[15px]">
                  <p className="leading-[26px]">
                    <Marked text={s.text} fixes={s.fixes} />
                  </p>
                  {s.better && (
                    <p className="flex items-start gap-2 rounded-xl bg-primary/10 px-3 py-2.5 text-sm">
                      <Sparkles className="mt-0.5 size-4 shrink-0 text-primary-text" aria-hidden />
                      <span>
                        <small className="block text-[11px] font-bold tracking-wider text-primary-text uppercase">
                          {tr("shortWriting.better")}
                        </small>
                        {s.better}
                      </span>
                    </p>
                  )}
                  {s.why && (
                    <p className="flex gap-1.5 text-[13px] text-muted-foreground">
                      <Info className="mt-[3px] size-3.5 shrink-0" aria-hidden />
                      <span>{s.why}</span>
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
