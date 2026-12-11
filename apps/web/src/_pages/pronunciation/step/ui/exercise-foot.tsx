"use client";

import { Check, Loader2, Mic, SkipForward, X } from "lucide-react";
import type { PronLearnerItem } from "@exam-prep/core";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { answerText, isReady, type Draft } from "../model/item-draft";
import type { PronLessonRun } from "../model/use-pron-lesson";

export function ExerciseFoot({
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
  const { lastInQueue, next, busy, failed, checked, skip, recorder, check } = lesson;
  const goLabel = tr(lastInQueue ? "pron.seeResult" : "pron.continue");
  const goButton = (
    <button type="button" className="pn-btn pri" onClick={next} disabled={busy === "finish"} data-testid="pn-next" autoFocus>
      {busy === "finish" && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {failed === "finish" ? tr("pron.sendFailed") : goLabel}
    </button>
  );
  if (!checked) {
    return item.type === "say" ? (
      <div className="pn-foot">
        <div className="pn-foot-in row">
          <span className="pn-fh">{tr("pron.cantSpeak")}</span>
          <button
            type="button"
            className="pn-btn ghost"
            onClick={() => skip()}
            disabled={busy != null || recorder.recording}
            data-testid="pn-skip"
          >
            {tr("pron.skip")}
          </button>
        </div>
      </div>
    ) : (
      <div className="pn-foot">
        <div className="pn-foot-in row">
          <span className="pn-fh" />
          <button
            type="button"
            className="pn-btn pri"
            onClick={() => check()}
            disabled={!isReady(item, draft) || busy != null}
            data-testid="pn-check"
          >
            {busy === "check" && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {tr("pron.check")}
          </button>
        </div>
      </div>
    );
  } else if (!checked.counted) {
    return (
      <div className="pn-foot">
        <div className="pn-foot-in row">
          <div className="pn-fb" role="status">
            <span className="pn-fi neutral">
              <Mic className="size-[22px]" aria-hidden />
            </span>
            <div>
              <b>{tr("pron.noGrader")}</b>
              <p className="pn-ans">{tr("pron.noGraderBody")}</p>
            </div>
          </div>
          {goButton}
        </div>
      </div>
    );
  } else {
    const full = checked.item;
    const isSay = item.type === "say";
    const heading = checked.skipped
      ? tr("pron.skipped")
      : checked.correct
        ? isSay
          ? checked.score != null
            ? tr("pron.sayPass", { n: checked.score })
            : tr("pron.sayPassPlain")
          : tr("pron.right")
        : isSay
          ? tr("pron.sayFail")
          : tr("pron.wrong");
    const line = checked.skipped
      ? tr("pron.skippedBody")
      : isSay
        ? checked.heard != null
          ? tr("pron.heard", { w: checked.heard })
          : null
        : checked.correct
          ? null
          : tr("pron.answer", { a: answerText(locale, full, draft) });
    return (
      <div className={cn("pn-foot", checked.correct ? "ok" : "bad")} data-testid="pn-feedback" data-correct={checked.correct}>
        <div className="pn-foot-in row">
          <div className="pn-fb" role="status">
            <span className="pn-fi">
              {checked.skipped ? (
                <SkipForward className="size-[22px]" aria-hidden />
              ) : checked.correct ? (
                <Check className="size-[22px]" aria-hidden />
              ) : (
                <X className="size-[22px]" aria-hidden />
              )}
            </span>
            <div>
              <b>{heading}</b>
              {line && <p className="pn-ans">{line}</p>}
              {!checked.skipped && (
                <p className="pn-why">
                  <b>{tr("pron.why")}</b> {full.why}
                </p>
              )}
            </div>
          </div>
          {goButton}
        </div>
      </div>
    );
  }
}
