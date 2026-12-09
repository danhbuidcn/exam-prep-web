"use client";

import { useState } from "react";
import { FileText, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DialogActions, EditDialog } from "@/components/ui/edit-dialog";
import { Segmented } from "@/components/ui/segmented";
import { s3Action } from "@/shared/api";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { Chip } from "./parts";
import type { Collocation, LibraryWord, PreviewRow } from "./types";

type Mode = "one" | "list" | "file";
const MAX_ROWS = 500;
const MAX_BYTES = 1024 * 1024;

const input =
  "h-12 w-full min-w-0 rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

const countRows = (raw: string) => raw.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#")).length;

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
  const [mode, setMode] = useState<Mode>("one");
  const [pending, setPending] = useState(false);
  const [word, setWord] = useState("");
  const [context, setContext] = useState("");
  const [found, setFound] = useState<{ word: LibraryWord; collocations: Collocation[] } | null>(null);
  const [missing, setMissing] = useState(false);
  const [meaning, setMeaning] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [list, setList] = useState("");
  const [fileRaw, setFileRaw] = useState<{ name: string; raw: string } | null>(null);
  const [preview, setPreview] = useState<PreviewRow[] | null>(null);
  const [error, setError] = useState("");

  const reset = () => {
    setWord("");
    setContext("");
    setFound(null);
    setMissing(false);
    setMeaning("");
    setPicked([]);
    setList("");
    setFileRaw(null);
    setPreview(null);
    setError("");
  };
  const close = () => {
    onOpenChange(false);
    reset();
  };
  const switchMode = (m: Mode) => {
    setMode(m);
    setPreview(null);
    setError("");
  };

  const run = async (fn: () => Promise<void>) => {
    setPending(true);
    try {
      await fn();
    } catch {
      toast.error(tr("vocab.failed"));
    } finally {
      setPending(false);
    }
  };

  const lookup = () => {
    const text = word.trim();
    if (!text) return toast(tr("vocab.add.enterWord"));
    void run(async () => {
      const { library } = await s3Action<{ library: LibraryWord[] }>("GET", `/ielts/vocab/lookup?text=${encodeURIComponent(text)}`);
      setPicked([]);
      if (library[0]) {
        const lemma = library[0].lemma.toLowerCase();
        const { items } = await s3Action<{ items: Collocation[] }>("GET", "/ielts/vocab/collocations");
        const re = new RegExp(`\\b${lemma.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
        setFound({ word: library[0], collocations: items.filter((c) => re.test(c.phrase)).slice(0, 4) });
        setMissing(false);
      } else {
        setFound(null);
        setMissing(true);
      }
    });
  };

  const askAi = () =>
    run(async () => {
      const res = await s3Action<{ status: string; result?: { meaningVi: string } }>("POST", "/ielts/vocab/lookup-ai", {
        text: word.trim(),
      });
      if (res.status === "done" && res.result?.meaningVi) {
        setMeaning(res.result.meaningVi);
        toast(tr("vocab.add.aiDone"));
      } else toast(tr("vocab.add.aiFail"));
    });

  const saveOne = () =>
    run(async () => {
      const text = word.trim();
      if (found) {
        await s3Action("POST", "/ielts/vocab/words", {
          kind: "word",
          contentRef: found.word.id,
          source: "manual",
          context: context.trim() || null,
        });
        for (const id of picked) await s3Action("POST", "/ielts/vocab/words", { kind: "collocation", contentRef: id, source: "manual" });
        toast.success(tr("vocab.saved"));
      } else {
        await s3Action("POST", "/ielts/vocab/words", {
          kind: /\s/.test(text) ? "collocation" : "word",
          text,
          meaning: meaning.trim() || null,
          source: "manual",
          context: context.trim() || null,
        });
        toast.success(tr(meaning.trim() ? "vocab.saved" : "vocab.add.savedNoMeaning"));
      }
      onAdded();
      close();
    });

  const raw = mode === "file" ? (fileRaw?.raw ?? "") : list;
  const format = mode === "file" ? "file" : "list";

  const check = () => {
    if (countRows(raw) > MAX_ROWS) return setError(tr("vocab.add.tooMany"));
    setError("");
    void run(async () => {
      const { rows } = await s3Action<{ rows: PreviewRow[] }>("POST", "/ielts/vocab/import/preview", { raw, format });
      setPreview(rows);
    });
  };

  const pickFile = async (file: File | undefined) => {
    setPreview(null);
    setError("");
    if (!file) return;
    if (file.size > MAX_BYTES) return setError(tr("vocab.add.tooMany"));
    const text = await file.text();
    if (countRows(text) > MAX_ROWS) {
      setFileRaw(null);
      return setError(tr("vocab.add.tooMany"));
    }
    setFileRaw({ name: file.name, raw: text });
    void run(async () => {
      const { rows } = await s3Action<{ rows: PreviewRow[] }>("POST", "/ielts/vocab/import/preview", { raw: text, format: "file" });
      setPreview(rows);
    });
  };

  const saveList = () =>
    run(async () => {
      const { added } = await s3Action<{ added: number }>("POST", "/ielts/vocab/import", { raw, format });
      toast.success(fill(tr("vocab.add.savedN"), { n: added }));
      onAdded();
      close();
    });

  const previewBox =
    preview &&
    (() => {
      const group = (g: PreviewRow["group"]) => preview.filter((r) => r.group === g).map((r) => r.text);
      const toSave = preview.filter((r) => r.group !== "saved").length;
      return (
        <>
          <div className="mt-3 flex flex-col gap-2 rounded-2xl border p-3">
            {(
              [
                ["library", "vocab.add.pvLibrary"],
                ["custom", "vocab.add.pvCustom"],
                ["saved", "vocab.add.pvSaved"],
              ] as const
            ).map(([g, key]) => {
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
    })();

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
        {mode === "one" && (
          <>
            <div className="flex gap-2">
              <input
                className={input}
                value={word}
                maxLength={100}
                onChange={(e) => {
                  setWord(e.target.value);
                  setFound(null);
                  setMissing(false);
                }}
                onKeyDown={(e) => e.key === "Enter" && lookup()}
                placeholder={tr("vocab.add.word")}
                aria-label={tr("vocab.add.word")}
              />
              <Button size="form" className="font-bold" disabled={pending} onClick={lookup}>
                {tr("vocab.add.lookup")}
              </Button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">{tr("vocab.add.where")}</span>
              <input
                className={input}
                value={context}
                maxLength={500}
                onChange={(e) => setContext(e.target.value)}
                aria-label={tr("vocab.add.where")}
              />
            </label>
            <p className="text-xs text-muted-foreground">{tr("vocab.add.tip")}</p>
            {found && (
              <>
                <div className="flex flex-col gap-1.5 rounded-2xl border p-3">
                  <div className="flex items-center gap-2">
                    <b>{found.word.lemma}</b>
                    {found.word.cefr && <Chip>{found.word.cefr}</Chip>}
                  </div>
                  <p className="text-sm">{[found.word.meaningVi, found.word.definitionEn].filter(Boolean).join(" · ")}</p>
                  {found.collocations.length > 0 && (
                    <>
                      <span className="text-sm font-medium">{tr("vocab.add.withColloc")}</span>
                      {found.collocations.map((c) => (
                        <label key={c.id} className="flex min-h-11 items-center gap-3 text-sm">
                          <input
                            type="checkbox"
                            className="size-4 accent-primary"
                            checked={picked.includes(c.id)}
                            onChange={(e) => setPicked((cur) => (e.target.checked ? [...cur, c.id] : cur.filter((x) => x !== c.id)))}
                          />
                          {c.phrase}
                        </label>
                      ))}
                    </>
                  )}
                </div>
                <DialogActions>
                  <Button size="form" className="font-bold" disabled={pending} onClick={saveOne}>
                    {tr("vocab.add.save")}
                  </Button>
                </DialogActions>
              </>
            )}
            {missing && (
              <>
                <div className="flex flex-col gap-2 rounded-2xl border p-3">
                  <p className="text-sm">{tr("vocab.add.notFound")}</p>
                  <input
                    className={input}
                    value={meaning}
                    maxLength={200}
                    onChange={(e) => setMeaning(e.target.value)}
                    placeholder={tr("vocab.meaningVi")}
                    aria-label={tr("vocab.meaningVi")}
                  />
                  {aiAvailable ? (
                    <Button variant="card" className="h-10 self-start rounded-xl px-3 max-md:h-11" disabled={pending} onClick={askAi}>
                      <Sparkles className="size-3.5" aria-hidden />
                      {tr("vocab.add.ai")}
                    </Button>
                  ) : (
                    <p className="text-xs text-muted-foreground">{tr("vocab.add.noAi")}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{tr("vocab.add.emptyHint")}</p>
                </div>
                <DialogActions>
                  <Button size="form" className="font-bold" disabled={pending} onClick={saveOne}>
                    {tr("vocab.add.save")}
                  </Button>
                </DialogActions>
              </>
            )}
          </>
        )}

        {mode === "list" && (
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
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {!preview && (
              <DialogActions>
                <Button size="form" className="font-bold" disabled={pending || !list.trim()} onClick={check}>
                  {tr("vocab.add.check")}
                </Button>
              </DialogActions>
            )}
            {previewBox}
          </>
        )}

        {mode === "file" && (
          <>
            <p className="text-xs text-muted-foreground">{tr("vocab.add.fileRule")}</p>
            <label className="inline-flex h-11 w-fit cursor-pointer items-center gap-2 rounded-xl border border-input bg-card px-4 text-sm font-medium hover:bg-muted focus-within:ring-3 focus-within:ring-ring/50">
              <FileText className="size-4" aria-hidden />
              {fileRaw?.name ?? tr("vocab.add.choose")}
              <input
                type="file"
                accept=".txt,.csv,text/plain,text/csv"
                className="sr-only"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {previewBox}
          </>
        )}
      </div>
    </EditDialog>
  );
}
