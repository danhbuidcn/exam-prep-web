"use client";

import { useMemo, useState } from "react";
import { ROAD_HREF } from "@/entities/learning-road";
import type { AttemptRow, TestRow } from "@exam-prep/core";
import type { TestQuestion, TestSection } from "@exam-prep/shared";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { filled } from "../model/answer-counts";
import { useAttempt, type ExamInfo } from "../model/use-attempt";
import { useHighlights } from "../model/use-highlights";
import { ListeningPane, STICKY_PANE } from "./listening-pane";
import { QuestionGroup } from "./question-group";
import { sectionQuestions } from "./question-chips";
import { ReadingPassage } from "./reading-passage";
import { TakerDialogs, type TakerDialog } from "./taker-dialogs";
import { TakerFooter } from "./taker-footer";
import { TakerHeader } from "./taker-header";

export type { ExamInfo } from "../model/use-attempt";

export function Taker({
  attempt,
  test,
  locale,
  exam,
  roadNode = null,
}: {
  attempt: AttemptRow;
  test: TestRow;
  locale: Locale;
  exam?: ExamInfo;
  roadNode?: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const run = useAttempt({ attempt, test, exam, roadNode });
  const { skill, answers } = run;
  const marks = useHighlights(attempt.id);
  const sections = useMemo(
    () => test.body.sections.filter((s) => !attempt.parts.length || attempt.parts.includes(s.partNumber)),
    [test, attempt.parts],
  );
  const [partIndex, setPartIndex] = useState(0);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [readingTab, setReadingTab] = useState<"passage" | "questions">("questions");
  const [dialog, setDialog] = useState<TakerDialog>(null);
  const [highlightOn, setHighlightOn] = useState(false);

  const section: TestSection = sections[partIndex];
  const questions = useMemo(() => sections.flatMap(sectionQuestions), [sections]);
  const countOf = (qs: TestQuestion[]) => ({
    done: qs.reduce((n, q) => n + filled(q, answers[q.id]), 0),
    total: qs.reduce((n, q) => n + (q.selectCount ?? 1), 0),
  });
  const { done: answeredCount, total } = countOf(questions);
  const flagged = questions.filter((q) => answers[q.id]?.flagged);
  const partCounts = sections.map((s) => ({ section: s, ...countOf(sectionQuestions(s)) }));
  const blank = total - answeredCount;
  const partName = (s: TestSection) => fill(tr(skill === "listening" ? "ieltsPartLabel" : "ieltsPassageLabel"), { n: s.partNumber });

  const goToPart = (index: number) => {
    void run.sync();
    setPartIndex(index);
    window.scrollTo({ top: 0 });
  };
  const jump = (number: number) => document.getElementById(`q-${number}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  const jumpFlagged = () => {
    const sorted = flagged.map((q) => q.number).sort((a, b) => a - b);
    if (!sorted.length) return;
    const next = sorted.find((n) => n >= section.questionFrom && n <= section.questionTo) ?? sorted[0];
    const target = sections.findIndex((s) => next >= s.questionFrom && next <= s.questionTo);
    if (target !== partIndex) setPartIndex(target);
    setTimeout(() => jump(next), 50);
  };

  const questionsPane = (
    <div className="space-y-8">
      {section.groups.map((group) => (
        <QuestionGroup
          key={group.id}
          group={group}
          locale={locale}
          answers={answers}
          onAnswer={run.setAnswer}
          onFlag={run.toggleFlag}
          checked={checked}
          onCheck={(id) => setChecked((cur) => new Set(cur).add(id))}
        />
      ))}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <TakerHeader
        locale={locale}
        title={test.title}
        exam={exam}
        roadNode={roadNode}
        attempt={run}
        sections={sections}
        partIndex={partIndex}
        partName={partName}
        goToPart={goToPart}
        highlightOn={highlightOn}
        toggleHighlight={() => setHighlightOn((v) => !v)}
        answeredCount={answeredCount}
        total={total}
        submitLabel={tr(exam ? "examSubmitSection" : attempt.parts.length ? "ieltsFinish" : "ieltsSubmit")}
        onExit={() => (exam ? run.leave("/ielts/exam") : setDialog("exit"))}
        onNotes={() => setDialog("notes")}
        onSubmit={() => setDialog("submit")}
      />

      <main className="w-full flex-1 px-3 pb-32 pt-6 sm:px-6">
        {skill === "listening" ? (
          <div className="grid gap-8 lg:grid-cols-2">
            <ListeningPane section={section} locale={locale} exam={!!exam} canTranscript={attempt.mode !== "exam"} />
            {questionsPane}
          </div>
        ) : (
          <>
            <div className="mb-4 flex gap-1 rounded-full bg-muted p-1 lg:hidden" role="tablist">
              {(["passage", "questions"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={readingTab === tab}
                  onClick={() => setReadingTab(tab)}
                  className={cn(
                    "h-10 flex-1 rounded-full text-sm font-medium",
                    readingTab === tab ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground",
                  )}
                >
                  {tr(tab === "passage" ? "ieltsTabPassage" : "ieltsTabQuestions")}
                </button>
              ))}
            </div>
            <div className="grid gap-8 lg:grid-cols-2">
              <div className={cn(STICKY_PANE, readingTab !== "passage" && "hidden lg:block")}>
                <ReadingPassage
                  section={section}
                  highlights={marks.highlights}
                  onSelect={() => highlightOn && marks.highlightSelection()}
                  onRemove={marks.removeHighlight}
                />
              </div>
              <div className={cn(readingTab !== "questions" && "hidden lg:block")}>{questionsPane}</div>
            </div>
          </>
        )}
      </main>

      <TakerFooter
        locale={locale}
        section={section}
        answers={answers}
        answeredCount={answeredCount}
        total={total}
        flaggedCount={flagged.length}
        partCounts={partCounts}
        partIndex={partIndex}
        partName={partName}
        goToPart={goToPart}
        jump={jump}
        jumpFlagged={jumpFlagged}
        onSeeAll={() => setDialog("all")}
      />

      <TakerDialogs
        locale={locale}
        dialog={dialog}
        setDialog={setDialog}
        pending={run.pending}
        blank={blank}
        flagged={flagged}
        confirmLabel={blank > 0 ? tr("ieltsSubmitAnyway") : tr("ieltsSubmit")}
        onSubmit={() => run.submit(false, () => setDialog(null))}
        onLeave={() => run.leave(roadNode ? ROAD_HREF : "/ielts/mock-tests")}
        notes={marks.notes}
        setNotes={marks.setNotes}
        sections={sections}
        answers={answers}
        partName={partName}
        goToQuestion={(i, q) => {
          setDialog(null);
          goToPart(i);
          setTimeout(() => jump(q.number), 80);
        }}
      />
    </div>
  );
}
