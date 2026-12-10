"use client";

import type { AttemptAnswers, TestQuestion, TestSection } from "@exam-prep/shared";
import { Button, ConfirmDialog, DialogActions, EditDialog } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { QuestionChips, sectionQuestions } from "./question-chips";

export type TakerDialog = "submit" | "exit" | "notes" | "all" | null;

export function TakerDialogs({
  locale,
  dialog,
  setDialog,
  pending,
  blank,
  flagged,
  confirmLabel,
  onSubmit,
  onLeave,
  notes,
  setNotes,
  sections,
  answers,
  partName,
  goToQuestion,
}: {
  locale: Locale;
  dialog: TakerDialog;
  setDialog: (d: TakerDialog) => void;
  pending: boolean;
  blank: number;
  flagged: TestQuestion[];
  confirmLabel: string;
  onSubmit: () => void;
  onLeave: () => void;
  notes: string;
  setNotes: (v: string) => void;
  sections: TestSection[];
  answers: AttemptAnswers;
  partName: (s: TestSection) => string;
  goToQuestion: (partIndex: number, q: TestQuestion) => void;
}) {
  const tr = (key: string) => t(locale, key);
  const close = (open: boolean) => !open && setDialog(null);
  const flaggedList = flagged
    .map((q) => q.number)
    .sort((a, b) => a - b)
    .join(", ");
  return (
    <>
      <ConfirmDialog
        open={dialog === "submit"}
        onOpenChange={close}
        title={blank > 0 ? fill(tr("ieltsSubmitBlank"), { n: blank }) : tr("ieltsSubmitConfirm")}
        body={
          <>
            {blank > 0 ? tr("ieltsSubmitBlankBody") : ""}
            {flagged.length > 0 && ` ${fill(tr("ieltsSubmitFlagged"), { n: flagged.length, list: flaggedList })}`}
          </>
        }
        closeLabel={tr("ieltsClose")}
        cancelLabel={tr("ieltsContinue")}
        confirmLabel={confirmLabel}
        pending={pending}
        onConfirm={onSubmit}
      />
      <EditDialog open={dialog === "notes"} onOpenChange={close} title={tr("ieltsNotesTitle")} closeLabel={tr("ieltsClose")}>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={8}
          aria-label={tr("ieltsNotes")}
          className="w-full rounded-2xl border border-input bg-card p-4 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        />
        <DialogActions>
          <Button size="form" className="font-bold" onClick={() => setDialog(null)}>
            {tr("done")}
          </Button>
        </DialogActions>
      </EditDialog>
      <EditDialog open={dialog === "all"} onOpenChange={close} title={tr("ieltsSeeAll")} closeLabel={tr("ieltsClose")}>
        <div className="space-y-4">
          {sections.map((sec, i) => (
            <div key={sec.partNumber} className="space-y-2">
              <p className="text-sm font-semibold">
                {partName(sec)} · {fill(tr("ieltsQuestionRange"), { from: sec.questionFrom, to: sec.questionTo })}
              </p>
              <div className="flex flex-wrap gap-1">
                <QuestionChips
                  questions={sectionQuestions(sec)}
                  answers={answers}
                  onPick={(q) => goToQuestion(i, q)}
                  className="size-9 rounded-lg border text-sm tabular-nums"
                  flaggedClassName="border-warning"
                />
              </div>
            </div>
          ))}
        </div>
      </EditDialog>
      <ConfirmDialog
        open={dialog === "exit"}
        onOpenChange={close}
        title={tr("ieltsExitTitle")}
        body={tr("ieltsExitBody")}
        closeLabel={tr("ieltsClose")}
        cancelLabel={tr("ieltsContinue")}
        confirmLabel={tr("ieltsLeave")}
        danger
        pending={pending}
        onConfirm={onLeave}
      />
    </>
  );
}
