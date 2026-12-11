"use client";

import { ArrowLeft } from "lucide-react";
import { ROAD_HREF, withRoadNode } from "@/entities/learning-road";
import { QuestionStrip, Segmented, TakeHeader } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { DictationMode } from "@/features/dictation";
import type { DictationLesson } from "../model/dictation-types";
import type { DictationRun } from "../model/use-dictation-run";

export function DictationHeader({
  d,
  lesson,
  mode,
  roadNode,
  locale,
}: {
  d: DictationRun;
  lesson: DictationLesson;
  mode: DictationMode;
  roadNode: string | null;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const { leave, title, summary, total, index, go, snapshots, back, canBack } = d;
  const modeSwitch = (
    <Segmented
      full
      label={tr("dictation.mode")}
      value={mode}
      options={[
        ["full", tr("dictation.modeFull")],
        ["blanks", tr("dictation.modeBlanks")],
      ]}
      onChange={(m) => m !== mode && leave(withRoadNode(`/ielts/dictation/${lesson.id}?mode=${m}`, roadNode))}
    />
  );
  return (
    <TakeHeader
      exit={
        roadNode
          ? { label: tr("road.exit"), onClick: () => leave(ROAD_HREF) }
          : { label: tr("dictation.back"), onClick: () => leave("/ielts/dictation") }
      }
      title={title}
      below={
        <>
          <div className="border-t px-3 py-2 md:hidden">{modeSwitch}</div>
          <QuestionStrip
            label={fill(tr("dictation.counter"), { n: summary ? total : index + 1, total })}
            count={total}
            current={summary ? total - 1 : index}
            answered={(i) => summary !== null || i < index}
            onSelect={(i) => go(i)}
            canSelect={(i) => !summary && i in snapshots.current}
          />
        </>
      }
    >
      <span className="flex-1" />
      <button
        type="button"
        onClick={back}
        disabled={!canBack}
        aria-label={tr("step.back")}
        title="Alt+←"
        className="flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent"
      >
        <ArrowLeft className="size-4" aria-hidden />
        <span className="hidden sm:inline">{tr("step.back")}</span>
      </button>
      <div className="hidden md:block md:[&_button]:whitespace-nowrap">{modeSwitch}</div>
    </TakeHeader>
  );
}
