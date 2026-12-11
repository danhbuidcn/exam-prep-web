"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { learningApiAction } from "@/shared/api";
import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { LibraryItem, WordKind } from "../model/vocab-types";
import { Chip, ListenButtons } from "./vocab-parts";

export function SaveButton({
  kind,
  contentRef,
  text,
  userWordId,
  locale,
  source = "library",
}: {
  kind: WordKind;
  contentRef: string;
  text: string;
  userWordId: string | null;
  locale: Locale;
  source?: "library" | "deck";
}) {
  const [savedId, setSavedId] = useState(userWordId);
  const [pending, setPending] = useState(false);
  const tr = (key: string) => t(locale, key);
  const toggle = async () => {
    setPending(true);
    try {
      if (savedId) {
        await learningApiAction("DELETE", `/ielts/vocab/words/${savedId}`);
        setSavedId(null);
        toast(tr("vocab.unsaved"));
      } else {
        const { id } = await learningApiAction<{ id: string }>("POST", "/ielts/vocab/words", { kind, contentRef, source });
        setSavedId(id);
        toast.success(tr("vocab.saved"));
      }
    } catch {
      toast.error(tr("vocab.failed"));
    } finally {
      setPending(false);
    }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={Boolean(savedId)}
      aria-label={fill(tr(savedId ? "vocab.unsave" : "vocab.save"), { w: text })}
      className={cn(
        "ml-auto flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted max-md:size-11",
        savedId && "bg-amber-500/15 text-warning hover:bg-amber-500/25",
      )}
    >
      <Bookmark className={cn("size-4", savedId && "fill-current")} aria-hidden />
    </button>
  );
}

export function WordCard({ word, locale, source }: { word: LibraryItem; locale: Locale; source?: "library" | "deck" }) {
  return (
    <article className="flex min-w-0 flex-col gap-1.5 rounded-[20px] border bg-card px-4 py-3.5" data-testid="word-card">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <b className="text-lg font-bold">{word.lemma}</b>
        {word.cefr && <Chip>{word.cefr}</Chip>}
        <span className="min-w-0 text-xs text-muted-foreground">
          {word.pos}
          {word.ipaUs ? ` · /${word.ipaUs.replace(/^\/|\/$/g, "")}/` : ""}
        </span>
        <SaveButton kind="word" contentRef={word.id} text={word.lemma} userWordId={word.userWordId} locale={locale} source={source} />
      </div>
      <ListenButtons text={word.lemma} locale={locale} />
      {word.definitionEn && <p className="text-sm">{word.definitionEn}</p>}
      {word.exampleEn && <p className="text-sm italic text-muted-foreground">{word.exampleEn}</p>}
      {word.meaningVi && <p className="text-sm font-medium text-primary-text">{word.meaningVi}</p>}
      {word.topic && <span className="text-xs text-muted-foreground">{t(locale, `topic.${word.topic}`)}</span>}
    </article>
  );
}
