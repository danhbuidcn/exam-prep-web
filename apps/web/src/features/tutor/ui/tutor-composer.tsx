"use client";

import Link from "next/link";
import { useEffect, type RefObject } from "react";
import { AlertTriangle, ArrowDown, ChevronRight, Mic, Square } from "lucide-react";
import { Button } from "@/shared/ui";
import { cn } from "@/shared/lib";

export const MAX_CHARS = 2000;
const INPUT_MAX_HEIGHT = 144;

const sendClass =
  "flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/80";

export function TutorComposer({
  tr,
  input,
  draft,
  setDraft,
  up,
  toLatest,
  noai,
  busy,
  dictation,
  toggleMic,
  submit,
  onStop,
}: {
  tr: (key: string) => string;
  input: RefObject<HTMLTextAreaElement | null>;
  draft: string;
  setDraft: (v: string) => void;
  up: boolean;
  toLatest: () => void;
  noai: boolean;
  busy: boolean;
  dictation: { supported: boolean; listening: boolean };
  toggleMic: () => void;
  submit: () => void;
  onStop: () => void;
}) {
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    const wanted = el.scrollHeight + (el.offsetHeight - el.clientHeight);
    el.style.height = `${Math.min(wanted, INPUT_MAX_HEIGHT)}px`;
    el.style.overflowY = wanted > INPUT_MAX_HEIGHT ? "auto" : "hidden";
  }, [draft, input]);

  return (
    <div className="relative border-t px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-4">
      {up && (
        <button
          type="button"
          onClick={toLatest}
          className="absolute -top-11 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border bg-card px-3 py-1.5 text-xs font-medium shadow-sm"
        >
          <ArrowDown className="size-3.5" aria-hidden />
          {tr("tutor.latest")}
        </button>
      )}
      {noai ? (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <b>{tr("tutor.noaiTitle")}</b> {tr("tutor.noaiBody")}{" "}
            <Link href="/settings/keys" className="font-semibold underline">
              {tr("aiKeys.addLink")}
            </Link>
          </span>
        </div>
      ) : (
        <>
          <div className="flex items-end gap-1.5">
            <textarea
              ref={input}
              value={draft}
              rows={1}
              maxLength={MAX_CHARS}
              placeholder={tr("tutor.placeholder")}
              aria-label={tr("tutor.inputLabel")}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
              className="min-h-12 flex-1 resize-none overflow-y-hidden rounded-2xl border border-input bg-transparent px-3 py-[11px] text-base leading-6 outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            />
            {dictation.supported && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={tr(dictation.listening ? "tutor.micStop" : "tutor.mic")}
                aria-pressed={dictation.listening}
                onClick={toggleMic}
                className={cn("size-11", dictation.listening && "bg-destructive/10 text-destructive")}
              >
                <Mic />
              </Button>
            )}
            {busy ? (
              <button type="button" onClick={onStop} aria-label={tr("tutor.stop")} className={sendClass}>
                <Square className="size-4 fill-current" aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={!draft.trim()}
                aria-label={tr("tutor.send")}
                className={cn(sendClass, "disabled:opacity-50")}
              >
                <ChevronRight className="size-5" aria-hidden />
              </button>
            )}
          </div>
          <small className="mt-1.5 block text-center text-xs text-muted-foreground">{tr("tutor.aiNote")}</small>
        </>
      )}
    </div>
  );
}
