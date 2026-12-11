"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { learningApiAction } from "@/shared/api";
import { RoadFinish } from "@/entities/learning-road";
import { clearSaved, useSavedScope } from "@/shared/ui";
import { Button } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import type { GroupDetail, GroupDone } from "@/features/vocabulary";

export function DoneStep({
  group,
  locale,
  roadNode,
  firstTryCorrect,
  questions,
}: {
  group: GroupDetail;
  locale: Locale;
  roadNode: string | null;
  firstTryCorrect: number;
  questions: number;
}) {
  const tr = (key: string) => t(locale, key);
  const [state, setState] = useState<"saving" | "done" | "failed">("saving");
  const [done, setDone] = useState<GroupDone | null>(null);
  const started = useRef(false);
  const scope = useSavedScope();

  const save = useCallback(() => {
    setState("saving");
    learningApiAction<GroupDone>("POST", `/ielts/vocab/groups/${group.slug}/complete`, { firstTryCorrect, questions }, "/ielts/vocab")
      .then((r) => {
        setDone(r);
        setState("done");
        clearSaved(scope);
      })
      .catch(() => setState("failed"));
  }, [group.slug, firstTryCorrect, questions, scope]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    save();
  }, [save]);

  const accuracy = questions ? Math.round((firstTryCorrect / questions) * 100) : 100;
  const stats: [string | number, string][] = [
    [done?.newWords ?? group.words.length, "wordGroups.s.statNew"],
    [`${accuracy}%`, "wordGroups.s.statAccuracy"],
    [done?.cards ?? group.words.length * 2, "wordGroups.s.statCards"],
  ];
  const buttonBase = "inline-flex h-12 items-center rounded-2xl px-5 text-sm font-medium";
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card px-4 py-7 text-center sm:px-6">
      <h2 className="text-[22px] font-bold">{tr("wordGroups.s.doneTitle")}</h2>
      <p className="text-muted-foreground">{locale === "vi" ? group.titleVi : group.titleEn}</p>
      {state === "saving" && (
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {tr("wordGroups.s.saving")}
        </p>
      )}
      {state === "failed" && (
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm text-destructive">{tr("wordGroups.s.saveFailed")}</p>
          <Button variant="card" className="h-11 rounded-2xl px-5" onClick={save}>
            {tr("wordGroups.s.retry")}
          </Button>
        </div>
      )}
      {done && done.xp > 0 && <p className="text-[22px] font-bold text-primary-text">{fill(tr("wordGroups.s.xp"), { n: done.xp })}</p>}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {stats.map(([value, key]) => (
          <div key={key} className="flex flex-col items-center rounded-xl bg-secondary p-3">
            <b className="text-lg tabular-nums sm:text-[22px]">{value}</b>
            <span className="text-xs text-muted-foreground">{tr(key)}</span>
          </div>
        ))}
      </div>
      <p className="flex flex-wrap justify-center gap-1.5">
        {group.words.map((w) => (
          <Link
            key={w.id}
            href={`/ielts/vocab/word/${encodeURIComponent(w.lemma)}`}
            target="_blank"
            className="rounded-full border px-2.5 py-0.5 text-sm hover:bg-muted"
          >
            {w.lemma}
          </Link>
        ))}
      </p>
      {state === "done" && roadNode && (
        <RoadFinish node={roadNode} locale={locale} title={locale === "vi" ? group.titleVi : group.titleEn} className="border-t pt-4" />
      )}
      {state === "done" && !roadNode && (
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/ielts/vocab" className={cn(buttonBase, "border border-input bg-card hover:bg-muted")}>
            {tr("wordGroups.s.toVocab")}
          </Link>
          {done?.nextSlug ? (
            <Link
              href={`/ielts/vocab/group/${done.nextSlug}`}
              className={cn(buttonBase, "bg-primary font-bold text-primary-foreground hover:bg-primary/85")}
            >
              {tr("wordGroups.s.nextGroup")}
            </Link>
          ) : (
            <span className="self-center text-sm text-muted-foreground">{tr("wordGroups.s.noNext")}</span>
          )}
        </div>
      )}
    </section>
  );
}
