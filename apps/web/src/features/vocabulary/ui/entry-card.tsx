"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import type { GroupWord } from "../model/group-types";
import { ColoredWord, KeywordText, partsSpell } from "./mark";
import { Chip, say } from "./vocab-parts";

const label = "text-xs font-semibold uppercase tracking-wide text-muted-foreground";

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-1.5", className)}>
      <h4 className={label}>{title}</h4>
      {children}
    </section>
  );
}

function Listen({ word, locale }: { word: GroupWord; locale: Locale }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      {(["UK", "US"] as const).map((accent) => {
        const ipa = accent === "UK" ? word.ipaUk : word.ipaUs;
        return (
          <button
            key={accent}
            type="button"
            onClick={() => say(word.lemma, accent === "UK" ? "en-GB" : "en-US")}
            aria-label={fill(t(locale, "vocab.listen"), { accent })}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 hover:bg-muted max-md:h-11 max-md:px-3"
          >
            <Play className="size-3" aria-hidden />
            <b className="text-xs">{accent}</b>
            {ipa && <span className="text-muted-foreground">{ipa}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function EntryCard({
  word,
  locale,
  compact = false,
  className,
}: {
  word: GroupWord;
  locale: Locale;
  compact?: boolean;
  className?: string;
}) {
  const tr = (key: string) => t(locale, key);
  const e = word.entry;
  const parts = partsSpell(word.lemma, e.parts) ? e.parts : undefined;
  const senses = compact ? e.senses.slice(0, 1) : e.senses;

  const header = (
    <header className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <ColoredWord lemma={word.lemma} parts={parts} className="text-[28px] font-bold leading-9 break-words" />
        <span className="text-sm text-muted-foreground">{word.pos}</span>
        {word.cefr && <Chip>{word.cefr}</Chip>}
        <Chip tone={e.core === false ? "muted" : "warning"}>{tr(e.core === false ? "grp.e.recognize" : "grp.e.core")}</Chip>
      </div>
      <Listen word={word} locale={locale} />
    </header>
  );

  const meanings = senses.map((s, i) => (
    <div key={i} className="flex flex-col gap-1.5">
      {e.senses.length > 1 && !compact && <span className={label}>{fill(tr("grp.e.sense"), { n: i + 1 })}</span>}
      <p className="text-[17px] font-semibold leading-6 text-primary-text">{s.meaning_vi}</p>
      <p>{s.definition_en}</p>
      {s.pattern && (
        <p className="text-sm text-muted-foreground">
          <code className="rounded bg-muted px-1.5 py-0.5 text-[13px]">{s.pattern}</code>
        </p>
      )}
      {s.register && <p className="text-xs text-muted-foreground">{fill(tr("grp.e.register"), { r: s.register })}</p>}
      <ul className="flex flex-col gap-1.5">
        {s.examples.slice(0, compact ? 1 : 2).map((x, k) => (
          <li key={k} className="rounded-xl border-l-4 border-success bg-success/6 px-3 py-2">
            <KeywordText text={x.en} forms={word.forms} />
            <span className="block text-sm text-muted-foreground">{x.vi}</span>
          </li>
        ))}
      </ul>
    </div>
  ));

  if (compact) {
    return (
      <article className={cn("flex flex-col gap-3", className)}>
        {header}
        {meanings}
        {!!e.collocations?.length && (
          <p className="flex flex-wrap gap-1.5 text-sm">
            {e.collocations.slice(0, 4).map((c) => (
              <span key={c} className="rounded-full bg-muted px-2.5 py-0.5">
                {c}
              </span>
            ))}
          </p>
        )}
      </article>
    );
  }

  return (
    <article className={cn("flex flex-col gap-4", className)}>
      {header}

      {parts && e.why_vi && (
        <Section title={tr("grp.e.build")}>
          <div className="flex flex-wrap items-stretch gap-1.5">
            {parts.map((p, i) => (
              <span
                key={i}
                className={cn(
                  "flex flex-col rounded-xl border px-2.5 py-1.5",
                  p.kind === "root" ? "border-warning/50 bg-warning/10" : "border-skill-l/40 bg-skill-l/8",
                )}
              >
                <b className={p.kind === "root" ? "text-warning" : "text-skill-l"}>{p.text}</b>
                <span className="text-xs text-muted-foreground">{p.gloss_vi}</span>
              </span>
            ))}
          </div>
          <p>{e.why_vi}</p>
          {e.memo_vi && <p className="rounded-xl bg-muted px-3 py-2 text-sm">{fill(tr("grp.e.memo"), { text: e.memo_vi })}</p>}
        </Section>
      )}

      <div className="flex flex-col gap-4">{meanings}</div>

      {(e.idea_vi || e.scene_vi) && (
        <div className="grid gap-2 sm:grid-cols-2">
          {e.idea_vi && (
            <Section title={tr("grp.e.idea")} className="rounded-xl bg-secondary px-3 py-2.5">
              <p>{e.idea_vi}</p>
            </Section>
          )}
          {e.scene_vi && (
            <Section title={tr("grp.e.scene")} className="rounded-xl bg-secondary px-3 py-2.5">
              <p>{e.scene_vi}</p>
            </Section>
          )}
        </div>
      )}

      {!!e.family?.length && (
        <Section title={tr("grp.e.family")}>
          <p className="flex flex-wrap gap-1.5">
            {e.family.map((f) => (
              <Link
                key={`${f.word}:${f.pos}`}
                href={`/ielts/vocab/word/${encodeURIComponent(f.word)}`}
                className="rounded-full border px-2.5 py-0.5 text-sm hover:bg-muted"
              >
                {f.word} <span className="text-xs text-muted-foreground">{f.pos}</span>
              </Link>
            ))}
          </p>
        </Section>
      )}

      {!!e.collocations?.length && (
        <Section title={tr("grp.e.colloc")}>
          <p className="flex flex-wrap gap-1.5">
            {e.collocations.map((c) => (
              <span key={c} className="rounded-full bg-muted px-2.5 py-0.5 text-sm">
                {c}
              </span>
            ))}
          </p>
        </Section>
      )}

      {!!e.synonyms?.length && (
        <Section title={tr("grp.e.synonyms")}>
          <ul className="flex flex-col gap-1 text-sm">
            {e.synonyms.map((s) => (
              <li key={s.word}>
                <b>{s.word}</b> — {s.note_vi}
              </li>
            ))}
          </ul>
        </Section>
      )}
      {!!e.antonyms?.length && (
        <Section title={tr("grp.e.antonyms")}>
          <p className="text-sm">{e.antonyms.join(" · ")}</p>
        </Section>
      )}

      {!!e.mistakes_vi?.length && (
        <Section title={tr("grp.e.mistakes")}>
          <ul className="flex flex-col gap-2">
            {e.mistakes_vi.map((m, i) => (
              <li key={i} className="flex flex-col gap-0.5 rounded-xl border px-3 py-2 text-sm">
                <span>
                  <span aria-hidden className="text-destructive">
                    ✗{" "}
                  </span>
                  <s className="text-destructive">{m.wrong}</s>
                </span>
                <span>
                  <span aria-hidden className="text-success">
                    ✓{" "}
                  </span>
                  <b className="text-success">{m.right}</b>
                </span>
                <span className="text-muted-foreground">{m.note_vi}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {e.ielts_tip && (
        <Section title={tr("grp.e.tip")}>
          <p>{e.ielts_tip}</p>
        </Section>
      )}

      {e.take_vi && (
        <div className="rounded-xl bg-hl-yellow/60 px-3.5 py-2.5 text-foreground">
          <span className={cn(label, "text-foreground/70")}>{tr("grp.e.take")}</span>
          <p className="font-medium">{e.take_vi}</p>
        </div>
      )}
    </article>
  );
}
