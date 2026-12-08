"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowDown, Bot, ChevronRight, Clock, ExternalLink, Maximize2, Mic, Minimize2, RefreshCw, Square, Trash2, Volume2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ModelBubble, Chip, UserBubble, speakText } from "./tutor-message";
import { parseTutorReply } from "@exam-prep/core/src/s6/tutor/reply";
import { useDictation } from "./use-dictation";
import { useTutorChat } from "./use-tutor-chat";

const SUGGESTIONS = ["s6.tutor.sug1", "s6.tutor.sug2", "s6.tutor.sug3", "s6.tutor.sug4", "s6.tutor.sug5"];
const MAX_CHARS = 2000;
/** 5 lines of 24px text + 2 × 11px padding + 2 × 1px border: the box grows to here, then scrolls. */
const INPUT_MAX_HEIGHT = 144;
const AUTO_READ_KEY = "s6.tutor.autoread";
const WIDE_KEY = "s6.tutor.wide";

export type TutorChatProps = {
  locale: Locale;
  program: "ielts" | "toeic";
  /** Keeps one learner's conversation apart from another's on the same device. */
  userId: string;
  name: string | null;
  targetBand: string | null;
  daysLeft: number | null;
  /** "panel": the side panel beside every page (no width toggle; links to the full page and closes). Default "page". */
  variant?: "page" | "panel";
  onClose?: () => void;
};

export function TutorChat({ locale, program, userId, name, targetBand, daysLeft, variant = "page", onClose }: TutorChatProps) {
  const panel = variant === "panel";
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const chat = useTutorChat(`s6.tutor.v1.${userId}`);
  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [up, setUp] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const stick = useRef(true);
  const [autoRead, setAutoRead] = useState(false);
  const [wide, setWide] = useState(false);
  const draftBeforeMic = useRef("");
  const dictation = useDictation(locale === "vi" ? "vi-VN" : "en-US", (spoken) => setDraft(`${draftBeforeMic.current}${spoken}`.slice(0, MAX_CHARS)));

  const { messages, busy, noai } = chat;
  const lastMessage = messages[messages.length - 1];
  const waiting = busy && lastMessage?.role === "model" && lastMessage.text === "";

  // Follow the newest text unless the learner scrolled up to read.
  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // One line to start with; grows with the text to INPUT_MAX_HEIGHT and shows a scrollbar only past that.
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    const wanted = el.scrollHeight + (el.offsetHeight - el.clientHeight); // scrollHeight leaves out the border
    el.style.height = `${Math.min(wanted, INPUT_MAX_HEIGHT)}px`;
    el.style.overflowY = wanted > INPUT_MAX_HEIGHT ? "auto" : "hidden";
  }, [draft]);

  useEffect(() => {
    try {
      setAutoRead(localStorage.getItem(AUTO_READ_KEY) === "1");
      setWide(localStorage.getItem(WIDE_KEY) === "1");
    } catch {
      // Storage blocked: the switch just starts off.
    }
  }, []);
  const toggleWide = () => {
    setWide(!wide);
    try {
      localStorage.setItem(WIDE_KEY, wide ? "0" : "1");
    } catch {
      // Not saved; it still works until the page closes.
    }
  };
  const toggleAutoRead = () => {
    const next = !autoRead;
    setAutoRead(next);
    try {
      localStorage.setItem(AUTO_READ_KEY, next ? "1" : "0");
    } catch {
      // Not saved; it still works until the page closes.
    }
    if (!next) window.speechSynthesis?.cancel();
  };
  // Read a finished answer aloud (not one that was stopped or came from storage).
  const wasBusy = useRef(false);
  useEffect(() => {
    if (wasBusy.current && !busy && autoRead && lastMessage?.role === "model" && !lastMessage.stopped && lastMessage.text) {
      speakText(parseTutorReply(lastMessage.text).text, locale);
    }
    wasBusy.current = busy;
  }, [busy, autoRead, lastMessage, locale]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    stick.current = near;
    setUp(!near);
  };
  const toLatest = () => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };
  const fillDraft = (text: string) => {
    setDraft(text);
    input.current?.focus();
  };
  const toggleMic = () => {
    draftBeforeMic.current = draft && !/\s$/.test(draft) ? `${draft} ` : draft;
    dictation.toggle();
  };
  const submit = () => {
    if (!draft.trim() || busy) return;
    if (dictation.listening) dictation.toggle();
    stick.current = true;
    chat.send(draft);
    setDraft("");
  };

  const goal = targetBand === null ? tr("s6.tutor.goalNone") : tr("s6.tutor.goal", { band: targetBand });
  const emptyGoal = targetBand === null ? null : daysLeft === null ? tr("s6.tutor.emptyGoalNoDays", { band: targetBand }) : tr("s6.tutor.emptyGoal", { band: targetBand, days: daysLeft });

  return (
    <section data-testid="tutor-chat" data-wide={wide} data-variant={variant} className={cn("flex w-full flex-col overflow-hidden bg-card", panel ? "h-full" : cn("mx-auto h-[calc(100dvh-15rem)] min-h-[26rem] rounded-xl ring-1 ring-foreground/10 lg:h-[calc(100dvh-11rem)]", !wide && "max-w-[880px]"))}>
      <header className="flex items-center gap-2 border-b py-2.5 pl-4 pr-3 sm:pl-5">
        <div className="min-w-0 flex-1">
          <b className="block text-base">{tr("s6.tutor.title")}</b>
          <small className="flex items-center gap-1.5 text-muted-foreground">
            <i className="inline-block size-2 rounded-full bg-primary" aria-hidden />
            {goal}
          </small>
        </div>
        {!panel && (
          <Button variant="ghost" size="icon" aria-label={tr(wide ? "s6.tutor.collapse" : "s6.tutor.expand")} aria-pressed={wide} onClick={toggleWide} className="max-lg:hidden">
            {wide ? <Minimize2 /> : <Maximize2 />}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label={tr("s6.tutor.autoRead")}
          aria-pressed={autoRead}
          onClick={toggleAutoRead}
          className={cn("max-md:size-11", autoRead && "bg-primary/12 text-primary-text")}
        >
          <Volume2 />
        </Button>
        <Button variant="ghost" size="icon" aria-label={tr("s6.tutor.clear")} disabled={messages.length === 0} onClick={() => setConfirmClear(true)} className="max-md:size-11">
          <Trash2 />
        </Button>
        {panel && (
          <>
            <Button variant="ghost" size="icon" nativeButton={false} render={<Link href={`/${program}/tutor`} onClick={onClose} />} aria-label={tr("s6.tutor.openPage")}>
              <ExternalLink />
            </Button>
            <Button variant="ghost" size="icon" aria-label={tr("s6.tutor.closePanel")} onClick={onClose}>
              <X />
            </Button>
          </>
        )}
      </header>

      <div ref={scroller} onScroll={onScroll} role="log" aria-label={tr("s6.tutor.messages")} aria-live="polite" className="relative flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:p-5">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-2.5 px-2 py-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary-text">
              <Bot className="size-7" aria-hidden />
            </span>
            <h2 className="text-xl font-semibold leading-7">{name ? tr("s6.tutor.greeting", { name }) : tr("s6.tutor.greetingAnon")}</h2>
            {emptyGoal && <p className="text-sm text-muted-foreground">{emptyGoal}</p>}
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {SUGGESTIONS.map((k) => (
                <Chip key={k} onClick={() => fillDraft(tr(k))}>{tr(k)}</Chip>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) =>
            m.role === "user" ? (
              <div key={m.id} className="space-y-2">
                <UserBubble message={m} />
                {m.failed && <FailRow kind={m.failed} locale={locale} onRetry={chat.resend} />}
              </div>
            ) : m.text === "" && !m.stopped ? null : (
              <ModelBubble
                key={m.id}
                message={m}
                program={program}
                locale={locale}
                last={i === messages.length - 1 && !busy}
                onPick={fillDraft}
                onRate={(v) => chat.rate(m.id, v)}
                onDelete={() => chat.remove(m.id)}
              />
            ),
          )
        )}
        {waiting && (
          <p className="text-sm text-muted-foreground" role="status">
            {tr("s6.tutor.thinking")}
            <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-foreground align-middle" aria-hidden />
          </p>
        )}
      </div>

      <div className="relative border-t px-3 pb-3 pt-2.5 sm:px-4">
        {up && (
          <button type="button" onClick={toLatest} className="absolute -top-11 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border bg-card px-3 py-1.5 text-xs font-medium shadow-sm">
            <ArrowDown className="size-3.5" aria-hidden />
            {tr("s6.tutor.latest")}
          </button>
        )}
        {noai ? (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <b>{tr("s6.tutor.noaiTitle")}</b> {tr("s6.tutor.noaiBody")}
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
                placeholder={tr("s6.tutor.placeholder")}
                aria-label={tr("s6.tutor.inputLabel")}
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
                  aria-label={tr(dictation.listening ? "s6.tutor.micStop" : "s6.tutor.mic")}
                  aria-pressed={dictation.listening}
                  onClick={toggleMic}
                  className={cn("size-11", dictation.listening && "bg-destructive/10 text-destructive")}
                >
                  <Mic />
                </Button>
              )}
              {busy ? (
                <button type="button" onClick={chat.stop} aria-label={tr("s6.tutor.stop")} className={sendClass}>
                  <Square className="size-4 fill-current" aria-hidden />
                </button>
              ) : (
                <button type="button" onClick={submit} disabled={!draft.trim()} aria-label={tr("s6.tutor.send")} className={cn(sendClass, "disabled:opacity-50")}>
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              )}
            </div>
            <small className="mt-1.5 block text-center text-xs text-muted-foreground">{tr("s6.tutor.aiNote")}</small>
          </>
        )}
      </div>

      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tr("s6.tutor.clearTitle")}</DialogTitle>
            <DialogDescription>{tr("s6.tutor.clearBody")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmClear(false)}>{tr("s6.tutor.clearKeep")}</Button>
            <Button
              variant="destructive"
              onClick={() => {
                chat.clear();
                setConfirmClear(false);
              }}
            >
              {tr("s6.tutor.clear")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

const sendClass = "flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/80";

function FailRow({ kind, locale, onRetry }: { kind: "quota" | "error"; locale: Locale; onRetry: () => void }) {
  const quota = kind === "quota";
  const Icon = quota ? Clock : AlertTriangle;
  return (
    <div role="alert" className={cn("flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2.5 text-sm", quota ? "bg-muted" : "border-destructive/30 bg-destructive/5")}>
      <Icon className="size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">{t(locale, quota ? "s6.tutor.quota" : "s6.tutor.error")}</span>
      <Button variant="outline" size="sm" onClick={onRetry} className="max-md:h-11">
        <RefreshCw />
        {t(locale, quota ? "s6.tutor.resend" : "s6.tutor.retry")}
      </Button>
    </div>
  );
}
