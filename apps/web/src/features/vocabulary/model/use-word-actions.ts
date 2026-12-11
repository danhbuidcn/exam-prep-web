"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { learningApiAction } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { MyWord } from "./vocab-types";

export function useWordActions(locale: Locale) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<{ word: MyWord; value: string } | null>(null);
  const [deleting, setDeleting] = useState<MyWord | null>(null);
  const [edited, setEdited] = useState<Record<string, string | null>>({});
  const reload = () => router.refresh();

  const saveMeaning = async () => {
    if (!editing) return;
    const value = editing.value.trim();
    try {
      await learningApiAction("PATCH", `/ielts/vocab/words/${editing.word.id}`, { meaning: value || null }, "/ielts/vocab");
      setEdited((cur) => ({ ...cur, [editing.word.id]: value || editing.word.libraryMeaningVi }));
      setEditing(null);
      toast.success(tr("vocab.meaningSaved"));
    } catch {
      toast.error(tr("vocab.failed"));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setPending(true);
    try {
      await learningApiAction("DELETE", `/ielts/vocab/words/${deleting.id}`, undefined, "/ielts/vocab");
      toast(fill(tr("vocab.deleted"), { w: deleting.text }));
      setDeleting(null);
      reload();
    } catch {
      toast.error(tr("vocab.failed"));
    } finally {
      setPending(false);
    }
  };

  return { pending, adding, setAdding, editing, setEditing, deleting, setDeleting, edited, reload, saveMeaning, confirmDelete };
}

export type WordActions = ReturnType<typeof useWordActions>;
