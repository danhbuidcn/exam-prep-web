"use client";

import { FileText } from "lucide-react";
import { Button, DialogActions } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { AddWords } from "../model/use-add-words";
import type { PreviewRow } from "../model/vocab-types";

const GROUPS = [
  ["library", "vocab.add.pvLibrary"],
  ["custom", "vocab.add.pvCustom"],
  ["saved", "vocab.add.pvSaved"],
] as const;

function PreviewBox({ preview, add, locale }: { preview: PreviewRow[]; add: AddWords; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { pending, saveList } = add;
  const group = (g: PreviewRow["group"]) => preview.filter((r) => r.group === g).map((r) => r.text);
  const toSave = preview.filter((r) => r.group !== "saved").length;
  return (
    <>
      <div className="mt-3 flex flex-col gap-2 rounded-2xl border p-3">
        {GROUPS.map(([g, key]) => {
          const words = group(g);
          return (
            <div key={g}>
              <b className="text-sm">{fill(tr(key), { n: words.length })}</b>
              {words.length > 0 && <p className="break-words text-xs text-muted-foreground">{words.join(", ")}</p>}
            </div>
          );
        })}
      </div>
      <DialogActions>
        <Button size="form" className="font-bold" disabled={pending || toSave === 0} onClick={saveList}>
          {fill(tr("vocab.add.saveN"), { n: toSave })}
        </Button>
      </DialogActions>
    </>
  );
}

function ErrorLine({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {error}
    </p>
  );
}

export function AddWordList({ add, locale }: { add: AddWords; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { mode, pending, list, setList, fileRaw, preview, setPreview, error, check, pickFile } = add;
  return (
    <>
      {mode === "list" ? (
        <>
          <textarea
            className="min-h-36 w-full field-sizing-content rounded-2xl border border-input bg-card p-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
            value={list}
            onChange={(e) => {
              setList(e.target.value);
              setPreview(null);
            }}
            placeholder={tr("vocab.add.listPlaceholder")}
            aria-label={tr("vocab.add.listLabel")}
          />
          <ErrorLine error={error} />
          {!preview && (
            <DialogActions>
              <Button size="form" className="font-bold" disabled={pending || !list.trim()} onClick={check}>
                {tr("vocab.add.check")}
              </Button>
            </DialogActions>
          )}
        </>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">{tr("vocab.add.fileRule")}</p>
          <label className="inline-flex h-11 w-fit cursor-pointer items-center gap-2 rounded-xl border border-input bg-card px-4 text-sm font-medium hover:bg-muted focus-within:ring-3 focus-within:ring-ring/50">
            <FileText className="size-4" aria-hidden />
            {fileRaw?.name ?? tr("vocab.add.choose")}
            <input type="file" accept=".txt,.csv,text/plain,text/csv" className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
          </label>
          <ErrorLine error={error} />
        </>
      )}
      {preview && <PreviewBox preview={preview} add={add} locale={locale} />}
    </>
  );
}
