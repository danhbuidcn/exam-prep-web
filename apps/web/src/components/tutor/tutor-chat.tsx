"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowDown, ChevronRight, Clock, RefreshCw, Sparkles, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ModelBubble, Chip, UserBubble } from "./tutor-message";
import { useTutorChat } from "./use-tutor-chat";

const SUGGESTIONS = ["s6.tutor.sug1", "s6.tutor.sug2", "s6.tutor.sug3", "s6.tutor.sug4", "s6.tutor.sug5"];
const MAX_CHARS = 2000;

export type TutorChatProps = {
  locale: Locale;
  program: "ielts" | "toeic";
  /** Keeps one learner's conversation apart from another's on the same device. */
  userId: string;
  name: string | null;
  targetBand: string | null;
  daysLeft: number | null;
};

export function TutorChat({ locale, program, userId, name, targetBand, daysLeft }: TutorChatProps) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const chat = useTutorChat(`s6.tutor.v1.${userId}`);
  const [draft, setDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [up, setUp] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const stick = useRef(true);

  const { messages, busy, noai } = chat;
  const lastMessage = messages[messages.length - 1];
  const waiting = busy && lastMessage?.role === "model" && lastMessage.text === "";

  // Follow the newest text unless the learner scrolled up to read.
  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [draft]);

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
  const submit = () => {
    if (!draft.trim() || busy) return;
    stick.current = true;
    chat.send(draft);
    setDraft("");
  };

  const goal = targetBand === null ? tr("s6.tutor.goalNone") : tr("s6.tutor.goal", { band: targetBand });
  const emptyGoal = targetBand === null ? null : daysLeft === null ? tr("s6.tutor.emptyGoalNoDays", { band: targetBand }) : tr("s6.tutor.emptyGoal", { band: targetBand, days: daysLeft });

  return (
    <section className="flex h-[calc(100dvh-15rem)] min-h-[26rem] flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 lg:h-[calc(100dvh-11rem)]">
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <div className="min-w-0 flex-1">
          <b className="block text-base">{tr("s6.tutor.title")}</b>
          <small className="flex items-center gap-1.5 text-muted-foreground">
            <i className="inline-block size-2 rounded-full bg-primary" aria-hidden />
            {goal}
          </small>
        </div>
        <Button variant="ghost" size="icon" aria-label={tr("s6.tutor.clear")} disabled={messages.length === 0} onClick={() => setConfirmClear(true)} className="max-md:size-11">
          <Trash2 />
        </Button>
      </header>

      <div ref={scroller} onScroll={onScroll} role="log" aria-label={tr("s6.tutor.messages")} aria-live="polite" className="relative flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-xl flex-col items-center gap-3 py-8 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary-text">
              <Sparkles className="size-7" aria-hidden />
            </span>
            <h2 className="text-lg font-semibold">{name ? tr("s6.tutor.greeting", { name }) : tr("s6.tutor.greetingAnon")}</h2>
            {emptyGoal && <p className="text-sm text-muted-foreground">{emptyGoal}</p>}
            <div className="flex flex-wrap justify-center gap-2">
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

      <div className="relative border-t px-3 pb-2 pt-3 sm:px-4">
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
            <div className="flex items-end gap-2">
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
                className="max-h-40 min-h-11 flex-1 resize-none rounded-2xl border border-input bg-transparent px-3.5 py-2.5 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />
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

const sendClass = "flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/80";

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
