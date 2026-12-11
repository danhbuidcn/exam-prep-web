"use client";

import { useState } from "react";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import type { CardsView } from "@/features/writing-speaking";
import { card } from "@/features/writing-speaking";
import { SentenceCard, VocabCard } from "./rewrite-card-types";
import { SentenceCardView } from "./sentence-card";
import { VocabCardView } from "./vocab-card";

export function RewriteCards({ data, locale, readOnly = false }: { data: CardsView; locale: Locale; readOnly?: boolean }) {
  const tr = (key: string) => t(locale, key);
  const [all, setAll] = useState(false);
  const sentences = data.cards.filter((c): c is SentenceCard => c.kind === "sentence");
  const vocab = data.cards.filter((c): c is VocabCard => c.kind === "vocab");
  if (!data.cards.length) return null;
  const shown = all ? sentences : sentences.slice(0, 3);
  return (
    <section className={cn(card, "space-y-3")}>
      <div>
        <h2 className="font-semibold">{tr("writingSpeaking.rewriteTitle")}</h2>
        <p className="text-xs text-muted-foreground">{tr("writingSpeaking.rewriteHint")}</p>
      </div>
      {shown.map((c) => (
        <SentenceCardView
          key={`${c.feedbackId}-${c.key}`}
          c={c}
          skill={data.skill}
          canCheck={data.canCheck}
          readOnly={readOnly}
          locale={locale}
        />
      ))}
      {!all && sentences.length > 3 && (
        <button type="button" className="h-11 w-full rounded-xl border text-sm font-medium hover:bg-muted" onClick={() => setAll(true)}>
          {fill(tr("writingSpeaking.showAll"), { n: sentences.length })}
        </button>
      )}
      {vocab.map((c) => (
        <VocabCardView key={c.key} c={c} canCheck={data.canCheck} readOnly={readOnly} locale={locale} />
      ))}
    </section>
  );
}
