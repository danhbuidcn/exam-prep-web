"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bookmark, Check, Volume2 } from "lucide-react";
import { learningApiAction } from "@/shared/api";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { Lesson, LibraryWord } from "../model/player-types";

export function WordDialog({
  word,
  onClose,
  lesson,
  sentence,
  locale,
}: {
  word: string | null;
  onClose: () => void;
  lesson: Lesson;
  sentence: string;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const [entry, setEntry] = useState<LibraryWord | null | undefined>(undefined);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!word) return;
    let live = true;
    setEntry(undefined);
    setSaved(false);
    learningApiAction<{ library: LibraryWord[] }>("GET", `/ielts/vocab/lookup?text=${encodeURIComponent(word)}`)
      .then((r) => live && setEntry(r.library[0] ?? null))
      .catch(() => live && setEntry(null));
    return () => {
      live = false;
    };
  }, [word]);
  const say = () => {
    try {
      const u = new SpeechSynthesisUtterance(entry?.lemma ?? word ?? "");
      u.lang = "en-GB";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {}
  };
  const save = async () => {
    if (!entry) return;
    try {
      await learningApiAction("POST", "/ielts/vocab/words", {
        kind: "word",
        contentRef: entry.id,
        source: "shadowing",
        sourceRef: lesson.id,
        sourceTitle: lesson.title,
        context: sentence,
      });
      setSaved(true);
      toast.success(tr("shadowing.wordSaved"));
    } catch {
      toast.error(tr("shadowing.saveFailed"));
    }
  };
  return (
    <Dialog open={word !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{tr("shadowing.lookup")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <b className="text-2xl">{entry?.lemma ?? word}</b>
            <button
              type="button"
              onClick={say}
              aria-label={fill(tr("shadowing.hearWord"), { w: entry?.lemma ?? word ?? "" })}
              className="flex size-11 items-center justify-center rounded-full hover:bg-muted"
            >
              <Volume2 className="size-5" aria-hidden />
            </button>
          </div>
          {entry === undefined && <p className="text-sm text-muted-foreground">{tr("shadowing.lookupLoading")}</p>}
          {entry === null && <p className="text-sm text-muted-foreground">{tr("shadowing.lookupNone")}</p>}
          {entry && (
            <>
              <p className="text-sm text-muted-foreground">
                {[entry.ipaUs && `/${entry.ipaUs.replace(/^\/|\/$/g, "")}/`, entry.pos].filter(Boolean).join(" · ")}
              </p>
              {entry.meaningVi && <p className="text-lg font-medium">{entry.meaningVi}</p>}
              {entry.exampleEn && <p className="text-sm text-muted-foreground">{entry.exampleEn}</p>}
              <Button className="w-full" variant={saved ? "outline" : "default"} onClick={save} disabled={saved}>
                {saved ? <Check className="size-4" aria-hidden /> : <Bookmark className="size-4" aria-hidden />}
                {tr(saved ? "shadowing.wordSaved" : "shadowing.saveWord")}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
