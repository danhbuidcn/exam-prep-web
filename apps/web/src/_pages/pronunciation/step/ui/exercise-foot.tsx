"use client";

import { Check, Loader2, Mic, SkipForward, X } from "lucide-react";
import type { PronLearnerItem } from "@exam-prep/core";
import { plainWord } from "@exam-prep/core/src/modules/pronunciation/domain/grade";
import { cn, fill } from "@/shared/lib";
import { SayButton } from "@/shared/ui";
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
  const goLabel = tr(lastInQueue ? "pronunciation.seeResult" : "pronunciation.continue");
  const goButton = (
    <button type="button" className="pn-btn pri" onClick={next} disabled={busy === "finish"} data-testid="pn-next" autoFocus>
      {busy === "finish" && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {failed === "finish" ? tr("pronunciation.sendFailed") : goLabel}
    </button>
  );
  if (!checked) {
    return item.type === "say" ? (
      <div className="pn-foot">
        <div className="pn-foot-in row">
          <span className="pn-fh">{tr("pronunciation.cantSpeak")}</span>
          <button
            type="button"
            className="pn-btn ghost"
            onClick={() => skip()}
            disabled={busy != null || recorder.recording}
            data-testid="pn-skip"
          >
            {tr("pronunciation.skip")}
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
            {tr("pronunciation.check")}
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
              <b>{tr("pronunciation.noGrader")}</b>
              <p className="pn-ans">{tr("pronunciation.noGraderBody")}</p>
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
      ? tr("pronunciation.skipped")
      : checked.correct
        ? isSay
          ? checked.score != null
            ? tr("pronunciation.sayPass", { n: checked.score })
            : tr("pronunciation.sayPassPlain")
          : tr("pronunciation.right")
        : isSay
          ? tr("pronunciation.sayFail")
          : tr("pronunciation.wrong");
    const line = checked.skipped
      ? tr("pronunciation.skippedBody")
      : isSay
        ? checked.heard != null
          ? tr("pronunciation.heard", { w: checked.heard })
          : null
        : checked.correct
          ? null
          : tr("pronunciation.answer", { a: answerText(locale, full, draft) });
    const hasPlayer = item.type !== "count" && item.type !== "sort" && Boolean(checked.audioUrl ?? item.audioUrl);
    const spoken = checked.correct && !hasPlayer ? (item.words?.join(", ") ?? full.say ?? plainWord(full.word ?? "")) : null;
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
                  <b>{tr("pronunciation.why")}</b> {full.why}
                </p>
              )}
            </div>
          </div>
          {spoken && <SayButton text={spoken} locale={locale} />}
          {goButton}
        </div>
      </div>
    );
  }
}
