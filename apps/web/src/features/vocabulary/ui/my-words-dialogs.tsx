"use client";

import { Button, ConfirmDialog, DialogActions, EditDialog } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { WordActions } from "../model/use-word-actions";
import { AddWordsDialog } from "./add-words-dialog";
import { withBold } from "./with-bold";

export function MyWordsDialogs({ locale, aiAvailable, actions }: { locale: Locale; aiAvailable: boolean; actions: WordActions }) {
  const { adding, setAdding, reload: onAdded, editing, setEditing, saveMeaning, deleting, setDeleting, confirmDelete, pending } = actions;
  const tr = (key: string) => t(locale, key);
  return (
    <>
      <AddWordsDialog open={adding} onOpenChange={setAdding} locale={locale} aiAvailable={aiAvailable} onAdded={onAdded} />
      <EditDialog
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={tr("vocab.editTitle")}
        closeLabel={tr("vocab.close")}
      >
        {editing && (
          <div className="flex flex-col gap-3">
            <b className="text-2xl">{editing.word.text}</b>
            {editing.word.contentRef && editing.word.libraryMeaningVi && (
              <p className="text-xs text-muted-foreground">{fill(tr("vocab.libMeaning"), { m: editing.word.libraryMeaningVi })}</p>
            )}
            <input
              className="h-12 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              value={editing.value}
              maxLength={200}
              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && saveMeaning()}
              placeholder={tr("vocab.meaningVi")}
              aria-label={tr("vocab.meaningVi")}
              autoFocus
            />
            <DialogActions>
              <Button variant="card" size="form" onClick={() => setEditing(null)}>
                {tr("vocab.cancel")}
              </Button>
              <Button size="form" className="font-bold" onClick={saveMeaning}>
                {tr("vocab.saveBtn")}
              </Button>
            </DialogActions>
          </div>
        )}
      </EditDialog>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={tr("vocab.deleteTitle")}
        body={deleting ? withBold(tr("vocab.deleteBody"), deleting.text) : null}
        closeLabel={tr("vocab.close")}
        cancelLabel={tr("vocab.cancel")}
        confirmLabel={tr("vocab.delete")}
        danger
        pending={pending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
