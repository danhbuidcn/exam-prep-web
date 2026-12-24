"use client";

import { Check, Volume2 } from "lucide-react";
import type { IrregularVerb, VerbPattern } from "@exam-prep/core/src/modules/vocabulary/domain/irregular-verbs";
import { say } from "@/features/vocabulary";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

const card = "rounded-[20px] border bg-card shadow-[0_4px_12px_rgba(47,45,51,.06)]";
const forms = (v: IrregularVerb) => [v.base, v.past, v.pp].map((f) => f.replace(/\//g, " / "));

export function VerbTable({ groups, known, locale }: { groups: [VerbPattern, IrregularVerb[]][]; known: Set<string>; locale: Locale }) {
  return (
    <div className="flex flex-col gap-5">
      {groups.map(([pattern, verbs]) => (
        <section key={pattern} className={cn(card, "flex flex-col p-2 sm:p-3")} data-testid={`iv-group-${pattern}`}>
          <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3 pb-2 pt-2">
            <h2 className="text-base font-bold">{t(locale, `irregularVerbs.pattern.${pattern}`)}</h2>
            <span className="text-sm text-muted-foreground">{t(locale, `irregularVerbs.patternHint.${pattern}`)}</span>
            <span className="ml-auto text-xs tabular-nums text-muted-foreground">{verbs.length}</span>
          </header>
          <div
            role="table"
            aria-label={t(locale, `irregularVerbs.pattern.${pattern}`)}
            className="grid grid-cols-[repeat(3,minmax(0,1fr))_auto] text-sm md:grid-cols-[repeat(3,minmax(0,1fr))_auto_minmax(0,1.6fr)]"
          >
            <div role="row" className="contents text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {["V1", "V2", "V3"].map((h) => (
                <span key={h} role="columnheader" className="px-3 py-1.5">
                  {h}
                </span>
              ))}
              <span role="columnheader" className="w-11">
                <span className="sr-only">{t(locale, "irregularVerbs.listen")}</span>
              </span>
              <span role="columnheader" className="hidden px-3 py-1.5 md:block">
                {t(locale, "irregularVerbs.meaning")}
              </span>
            </div>
            {verbs.map((v) => {
              const [a, b, c] = forms(v);
              return (
                <div key={v.base} role="row" className="contents" data-testid="iv-row">
                  <span role="cell" className="flex items-center gap-1.5 border-t px-3 pt-2.5 font-semibold md:py-2.5">
                    {known.has(v.base) && <Check className="size-4 shrink-0 text-success" aria-label={t(locale, "irregularVerbs.known")} />}
                    {a}
                  </span>
                  <span role="cell" className="border-t px-3 pt-2.5 md:py-2.5">
                    {b}
                  </span>
                  <span role="cell" className="border-t px-3 pt-2.5 md:py-2.5">
                    {c}
                  </span>
                  <span role="cell" className="flex items-center border-t pt-1 md:py-1">
                    <button
                      type="button"
                      onClick={() => say(`${a}, ${b}, ${c}`, "en-GB")}
                      aria-label={`${t(locale, "irregularVerbs.listen")} ${v.base}`}
                      className="flex size-9 max-md:size-11 items-center justify-center rounded-full text-primary-text hover:bg-muted"
                    >
                      <Volume2 className="size-4" aria-hidden />
                    </button>
                  </span>
                  <span role="cell" className="col-span-4 px-3 pb-2.5 text-muted-foreground md:col-span-1 md:border-t md:py-2.5">
                    {v.vi}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
