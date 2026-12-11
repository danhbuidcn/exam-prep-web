"use client";

import { useState } from "react";
import { toast } from "sonner";
import { learningApiAction } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { Collocation, LibraryWord, PreviewRow } from "./vocab-types";

export type AddMode = "one" | "list" | "file";
const MAX_ROWS = 500;
const MAX_BYTES = 1024 * 1024;

const countRows = (raw: string) => raw.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#")).length;

export function useAddWords({
  locale,
  onOpenChange,
  onAdded,
}: {
  locale: Locale;
  onOpenChange: (open: boolean) => void;
  onAdded: () => void;
}) {
  const tr = (key: string) => t(locale, key);
  const [mode, setMode] = useState<AddMode>("one");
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
  const switchMode = (m: AddMode) => {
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
      const { library } = await learningApiAction<{ library: LibraryWord[] }>(
        "GET",
        `/ielts/vocab/lookup?text=${encodeURIComponent(text)}`,
      );
      setPicked([]);
      if (library[0]) {
        const lemma = library[0].lemma.toLowerCase();
        const { items } = await learningApiAction<{ items: Collocation[] }>("GET", "/ielts/vocab/collocations");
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
      const res = await learningApiAction<{ status: string; result?: { meaningVi: string } }>("POST", "/ielts/vocab/lookup-ai", {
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
        await learningApiAction("POST", "/ielts/vocab/words", {
          kind: "word",
          contentRef: found.word.id,
          source: "manual",
          context: context.trim() || null,
        });
        for (const id of picked)
          await learningApiAction("POST", "/ielts/vocab/words", { kind: "collocation", contentRef: id, source: "manual" });
        toast.success(tr("vocab.saved"));
      } else {
        await learningApiAction("POST", "/ielts/vocab/words", {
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
      const { rows } = await learningApiAction<{ rows: PreviewRow[] }>("POST", "/ielts/vocab/import/preview", { raw, format });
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
      const { rows } = await learningApiAction<{ rows: PreviewRow[] }>("POST", "/ielts/vocab/import/preview", {
        raw: text,
        format: "file",
      });
      setPreview(rows);
    });
  };

  const saveList = () =>
    run(async () => {
      const { added } = await learningApiAction<{ added: number }>("POST", "/ielts/vocab/import", { raw, format });
      toast.success(fill(tr("vocab.add.savedN"), { n: added }));
      onAdded();
      close();
    });

  return {
    mode,
    switchMode,
    pending,
    close,
    word,
    setWord,
    context,
    setContext,
    found,
    setFound,
    missing,
    setMissing,
    meaning,
    setMeaning,
    picked,
    setPicked,
    lookup,
    askAi,
    saveOne,
    list,
    setList,
    fileRaw,
    preview,
    setPreview,
    error,
    check,
    pickFile,
    saveList,
  };
}

export type AddWords = ReturnType<typeof useAddWords>;
