"use client";

import { EditDialog } from "@/shared/ui";
import { Segmented } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import { useAddWords } from "../model/use-add-words";
import { AddOneWord } from "./add-one-word";
import { AddWordList } from "./add-word-list";

export function AddWordsDialog({
  open,
  onOpenChange,
  locale,
  aiAvailable,
  onAdded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  aiAvailable: boolean;
  onAdded: () => void;
}) {
  const tr = (key: string) => t(locale, key);
  const add = useAddWords({ locale, onOpenChange, onAdded });
  const { mode, switchMode, close } = add;

  return (
    <EditDialog
      open={open}
      onOpenChange={(o) => (o ? onOpenChange(true) : close())}
      title={tr("vocab.add.title")}
      closeLabel={tr("vocab.close")}
    >
      <Segmented
        full
        label={tr("vocab.add.how")}
        value={mode}
        onChange={switchMode}
        options={[
          ["one", tr("vocab.add.one")],
          ["list", tr("vocab.add.list")],
          ["file", tr("vocab.add.file")],
        ]}
      />
      <div className="mt-3 flex flex-col gap-3">
        {mode === "one" ? <AddOneWord add={add} aiAvailable={aiAvailable} locale={locale} /> : <AddWordList add={add} locale={locale} />}
      </div>
    </EditDialog>
  );
}
