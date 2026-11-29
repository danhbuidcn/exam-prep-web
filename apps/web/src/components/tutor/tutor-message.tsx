"use client";

import Link from "next/link";
import { Check, ChevronRight, ClipboardList, FileCheck, GraduationCap, Headphones, Languages, Library, Mic, Route, SpellCheck, Trash2, Volume2, Wrench, X } from "lucide-react";
import { parseTutorReply } from "@exam-prep/core/src/s6/tutor/reply";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "./chat-store";

const ACTION_ICONS: Record<string, typeof Check> = {
  "mock-tests": FileCheck,
  grammar: SpellCheck,
  vocab: Languages,
  shadowing: Headphones,
  pronunciation: Mic,
  lessons: GraduationCap,
  "error-log": ClipboardList,
  plan: Route,
  tools: Wrench,
  samples: Library,
};

/** `**bold**` is the only formatting the tutor uses. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part))}
    </>
  );
}

const iconBtn = "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground max-md:size-11";

/** Reads `text` aloud with the browser voice; a device without a speech engine stays silent. */
export function speakText(text: string, locale: Locale) {
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = locale === "vi" ? "vi-VN" : "en-US";
    window.speechSynthesis.speak(u);
  } catch {
    // No speech engine: nothing to do.
  }
}

export function UserBubble({ message }: { message: ChatMessage }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-[4px] bg-primary/15 px-3.5 py-2.5 text-base leading-relaxed sm:max-w-[620px]">{message.text}</div>
    </div>
  );
}

export function ModelBubble({
  message,
  program,
  locale,
  last,
  onPick,
  onRate,
  onDelete,
}: {
  message: ChatMessage;
  program: string;
  locale: Locale;
  /** The newest answer shows the follow-up chips. */
  last: boolean;
  onPick: (text: string) => void;
  onRate: (v: "up" | "down") => void;
  onDelete: () => void;
}) {
  const { text, actions, suggest } = parseTutorReply(message.text);
  return (
    <div className="max-w-[680px] space-y-2">
      <div className="whitespace-pre-wrap break-words rounded-2xl rounded-bl-[4px] bg-secondary px-3.5 py-2.5 text-base leading-[26px] text-secondary-foreground">
        <Rich text={text} />
        {message.stopped && <em className="ml-1 text-sm not-italic text-muted-foreground">{t(locale, "s6.tutor.stopped")}</em>}
      </div>
      {!message.stopped && (
        <>
          <div className="flex items-center gap-0.5">
            <button type="button" className={cn(iconBtn, message.feedback === "up" && "text-primary-text")} aria-pressed={message.feedback === "up"} aria-label={t(locale, "s6.tutor.helpful")} onClick={() => onRate("up")}>
              <Check className="size-4" />
            </button>
            <button type="button" className={cn(iconBtn, message.feedback === "down" && "text-destructive")} aria-pressed={message.feedback === "down"} aria-label={t(locale, "s6.tutor.notHelpful")} onClick={() => onRate("down")}>
              <X className="size-4" />
            </button>
            <button type="button" className={iconBtn} aria-label={t(locale, "s6.tutor.readAloud")} onClick={() => speakText(text, locale)}>
              <Volume2 className="size-4" />
            </button>
            <button type="button" className={iconBtn} aria-label={t(locale, "s6.tutor.deleteMsg")} onClick={onDelete}>
              <Trash2 className="size-4" />
            </button>
          </div>
          {actions.length > 0 && (
            <div className="space-y-2">
              {actions.map((code) => {
                const page = code.split("?")[0];
                const Icon = ACTION_ICONS[page] ?? ChevronRight;
                return (
                  <Link key={code} href={`/${program}/${code}`} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 transition-colors hover:bg-muted">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary-text">
                      <Icon className="size-[18px]" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b className="block text-sm">{t(locale, `s6.tutor.act.${page}`)}</b>
                      <small className="text-muted-foreground">{t(locale, "s6.tutor.actOpen")}</small>
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                  </Link>
                );
              })}
            </div>
          )}
          {last && suggest.length > 0 && (
            <div className="space-y-1.5">
              <small className="text-muted-foreground">{t(locale, "s6.tutor.next")}</small>
              <div className="flex flex-wrap gap-2">
                {suggest.map((s) => (
                  <Chip key={s} onClick={() => onPick(s)}>{s}</Chip>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function Chip({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="min-h-9 rounded-full border bg-card px-3.5 py-1.5 text-left text-sm transition-colors hover:bg-muted max-md:min-h-11">
      {children}
    </button>
  );
}
