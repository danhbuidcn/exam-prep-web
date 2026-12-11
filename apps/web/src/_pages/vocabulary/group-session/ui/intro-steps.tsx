"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { AudioBar } from "@/shared/ui";
import { Button } from "@/shared/ui";
import { EditDialog } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { EntryCard } from "@/features/vocabulary";
import { GroupDiagram, groupMeta } from "./group-diagram";
import type { GroupDetail } from "@/features/vocabulary";
import { Chip, say } from "@/features/vocabulary";
import { NextRow } from "./mcq-step";

export function HookStep({ group, locale, onNext }: { group: GroupDetail; locale: Locale; onNext: () => void }) {
  const tr = (key: string) => t(locale, key);
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <p className="flex flex-wrap items-center gap-2">
        <Chip>{tr(`wordGroups.type.${group.type}`)}</Chip>
        <Chip tone="muted">{fill(tr("wordGroups.level"), { cefr: group.cefr })}</Chip>
        <Chip tone="muted">{fill(tr("wordGroups.words"), { n: group.words.length })}</Chip>
      </p>
      <div>
        <h1 className="text-2xl font-bold">{group.titleVi}</h1>
        <p className="text-muted-foreground">{group.titleEn}</p>
      </div>
      {group.hookVi && (
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("wordGroups.s.hookLabel")}</span>
          <p className="text-[19px] font-semibold leading-7">{group.hookVi}</p>
        </div>
      )}
      <GroupDiagram group={group} locale={locale} />
      {group.linkVi && (
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("wordGroups.s.linkLabel")}</span>
          <p>{group.linkVi}</p>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{groupMeta(locale, group.words.length, group.minutes)}</span>
        <NextRow label={tr("wordGroups.s.start")} onNext={onNext} />
      </div>
    </section>
  );
}

export function PassageStep({ group, locale, onNext }: { group: GroupDetail; locale: Locale; onNext: () => void }) {
  const tr = (key: string) => t(locale, key);
  const [open, setOpen] = useState<string | null>(null);
  const [showVi, setShowVi] = useState(false);
  const word = group.words.find((w) => w.lemma === open);
  const plain = group.passage.map((s) => s.text).join("");
  const playAll = useCallback((rate: number) => say(plain, "en-GB", rate), [plain]);
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-bold">{tr("wordGroups.s.passage")}</h2>
        <p className="text-sm text-muted-foreground">{tr("wordGroups.s.passageHint")}</p>
      </div>
      <p className="text-[17px] leading-8" data-testid="passage-text">
        {group.passage.map((seg, i) =>
          seg.lemma ? (
            <button
              key={i}
              type="button"
              onClick={() => setOpen(seg.lemma!)}
              className="rounded font-bold text-primary-text underline decoration-dotted underline-offset-4 hover:bg-primary/10"
            >
              {seg.text}
            </button>
          ) : (
            <span key={i}>{seg.text}</span>
          ),
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        <AudioBar locale={locale} onPlay={playAll} label={tr("wordGroups.s.listenAll")} className="w-full" />
        <Button variant="card" className="h-11 rounded-2xl" aria-pressed={showVi} onClick={() => setShowVi((v) => !v)}>
          {tr(showVi ? "wordGroups.s.hideVi" : "wordGroups.s.showVi")}
        </Button>
      </div>
      {showVi && <p className="rounded-xl bg-secondary px-3 py-2.5 text-muted-foreground">{group.passageVi}</p>}
      <NextRow label={tr("wordGroups.s.next")} onNext={onNext} />
      <EditDialog
        open={Boolean(word)}
        onOpenChange={(o) => !o && setOpen(null)}
        title={word?.lemma ?? ""}
        closeLabel={tr("wordGroups.s.close")}
      >
        {word && (
          <div className="flex flex-col gap-3">
            <EntryCard word={word} locale={locale} compact />
            <Link
              href={`/ielts/vocab/word/${encodeURIComponent(word.lemma)}`}
              target="_blank"
              className="text-sm font-medium text-primary-text underline"
            >
              {tr("wordGroups.s.open")}
            </Link>
          </div>
        )}
      </EditDialog>
    </section>
  );
}
