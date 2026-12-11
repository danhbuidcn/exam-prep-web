"use client";

import { toast } from "sonner";
import { Loader2, Mic, Repeat } from "lucide-react";
import type { PronLearnerItem } from "@exam-prep/core";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { promptOf, type Draft } from "../model/item-draft";
import type { PronLessonRun } from "../model/use-pron-lesson";
import { ItemStage } from "./pronunciation-items";

export function ExercisePanel({
  lesson,
  item,
  draft,
  locale,
}: {
  lesson: PronLessonRun;
  item: PronLearnerItem;
  draft: Draft;
  locale: Locale;
}) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const { redo, checked, setDraft, play, check, recorder, record, busy } = lesson;
  return (
    <section className="pn-panel pn-q" data-testid="pn-item" data-type={item.type}>
      <div className="pn-qh">
        <span className="pn-chip-t">{tr(`pronunciation.type.${item.type}`)}</span>
        {redo && (
          <span className="pn-chip-t warn">
            <Repeat className="size-3" aria-hidden />
            {tr("pronunciation.redoChip")}
          </span>
        )}
      </div>
      <h2 className="pn-p">{promptOf(locale, item)}</h2>
      <div className="pn-stage">
        <ItemStage
          item={item}
          draft={draft}
          checked={checked}
          locale={locale}
          onDraft={setDraft}
          onPlay={play}
          onSubmit={() => check()}
          onPickFirst={() => toast(tr("pronunciation.pickFirst"), { description: tr("pronunciation.pickFirstBody") })}
        />
        {item.type === "say" && !checked && (
          <div className="pn-micw">
            <button
              type="button"
              className={cn("pn-mic", recorder.recording && "on")}
              onClick={() => void record()}
              disabled={busy === "say"}
              aria-label={tr(recorder.recording ? "pronunciation.recStop" : "pronunciation.rec")}
              data-testid="pn-mic"
            >
              {busy === "say" ? (
                <Loader2 className="size-7 animate-spin" aria-hidden />
              ) : recorder.recording ? (
                <span className="pn-stop" />
              ) : (
                <Mic className="size-[30px]" aria-hidden />
              )}
            </button>
            <span className="pn-hintline">
              {tr(busy === "say" ? "pronunciation.grading" : recorder.recording ? "pronunciation.recOn" : "pronunciation.recHint")}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
