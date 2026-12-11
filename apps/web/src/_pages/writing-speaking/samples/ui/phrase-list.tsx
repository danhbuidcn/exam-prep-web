"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import type { Phrase } from "@exam-prep/core/src/modules/sample/domain/types";
import { learningApiAction } from "@/shared/api";
import { Button } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";

export function PhraseList({
  phrases,
  locale,
  source,
  sampleTitle,
}: {
  phrases: Phrase[];
  locale: Locale;
  source: "writing" | "speaking";
  sampleTitle: string;
}) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState<number | null>(null);
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  const save = async (i: number) => {
    const p = phrases[i];
    setSaving(i);
    try {
      await learningApiAction("POST", "/ielts/vocab/words", {
        kind: "collocation",
        text: p.en,
        meaning: p.meaning,
        source,
        sourceTitle: sampleTitle,
        context: p.example,
      });
      toast(t(locale, "s6.samples.saved"), { description: p.en });
    } catch {
      toast.error(t(locale, "s6.samples.saveFailed"));
    } finally {
      setSaving(null);
    }
  };
  return (
    <ul className="divide-y">
      {phrases.map((p, i) => (
        <li key={p.en} className="py-3">
          <div className="flex flex-wrap items-center gap-2">
            <b className="min-w-0 flex-1 break-words">{p.en}</b>
            <Button variant="ghost" size="sm" aria-expanded={open.has(i)} onClick={() => toggle(i)} className="max-md:h-11">
              {t(locale, open.has(i) ? "s6.samples.hide" : "s6.samples.show")}
            </Button>
            <Button variant="outline" size="sm" disabled={saving === i} onClick={() => save(i)} className="max-md:h-11">
              <Bookmark />
              {t(locale, "s6.samples.save")}
            </Button>
          </div>
          {open.has(i) && (
            <p className="mt-2 text-sm text-muted-foreground">
              {p.meaning}
              <br />
              <em>{p.example}</em>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
