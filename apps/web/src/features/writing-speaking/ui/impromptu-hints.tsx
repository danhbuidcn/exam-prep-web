"use client";

import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { SpeakingTaking } from "../model/writing-speaking-types";
import { outlineBtn } from "./writing-speaking-header";

type Toolkit = NonNullable<SpeakingTaking["toolkit"]>;

const FRAME_KEY: Record<number, string> = { 1: "writingSpeaking.frameARE", 2: "writingSpeaking.framePPF", 3: "writingSpeaking.framePEEL" };

function PhraseRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      <div className="mt-1 flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

export function ImpromptuHints({
  toolkit,
  part,
  initiallyOpen,
  hintLine,
  locale,
}: {
  toolkit: Toolkit;
  part: number;
  initiallyOpen: boolean;
  hintLine: string;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const [open, setOpen] = useState(initiallyOpen);
  const [notes, setNotes] = useState("");
  const [opener, setOpener] = useState(false);
  return (
    <div className="space-y-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((h) => !h)}
        className={cn(outlineBtn, open && "border-primary text-primary-text")}
      >
        <Lightbulb className="size-4" aria-hidden />
        {tr("writingSpeaking.hint")}
      </button>
      {open && (
        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">{hintLine}</p>
          <p className="text-sm font-medium">{tr(FRAME_KEY[part] ?? FRAME_KEY[3])}</p>
          {!!toolkit.phrases?.length && (
            <PhraseRow title={tr("writingSpeaking.phrases")}>
              {toolkit.phrases.map((p) => (
                <span key={p} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                  {p}
                </span>
              ))}
            </PhraseRow>
          )}
          {!!toolkit.try_phrases?.length && (
            <PhraseRow title={tr("writingSpeaking.tryUse")}>
              {toolkit.try_phrases.slice(0, 3).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setNotes((n) => `${n}${n && !n.endsWith(" ") ? " " : ""}${p} `)}
                  className="rounded-full border border-primary/40 px-2.5 py-1 text-xs text-primary-text hover:bg-primary/10"
                >
                  + {p}
                </button>
              ))}
            </PhraseRow>
          )}
          <label className="block text-xs font-medium text-muted-foreground">
            {tr("writingSpeaking.notes")}
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={tr("writingSpeaking.notesPh")}
              rows={3}
              className="mt-1 w-full rounded-xl border bg-background p-2 text-sm text-foreground"
            />
          </label>
          {part === 1 && !!toolkit.openers?.length && (
            <div>
              <button
                type="button"
                className="text-sm font-medium text-primary-text underline-offset-2 hover:underline"
                onClick={() => setOpener((o) => !o)}
              >
                {tr("writingSpeaking.opener")}
              </button>
              {opener && (
                <div className="mt-2 space-y-1 rounded-xl bg-muted p-3 text-sm">
                  {toolkit.openers.map((o) => (
                    <p key={o} className="italic">
                      “{o}”
                    </p>
                  ))}
                  <p className="text-xs text-muted-foreground">{tr("writingSpeaking.openerNote")}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
