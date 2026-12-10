"use client";

import type { RefObject } from "react";
import { AlertTriangle, Bot, Clock, RefreshCw } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import { Button } from "@/shared/ui";
import { cn } from "@/shared/lib";
import type { ChatMessage } from "../model/chat-store";
import { Chip, ModelBubble, UserBubble } from "./tutor-message";

const SUGGESTIONS = ["s6.tutor.sug1", "s6.tutor.sug2", "s6.tutor.sug3", "s6.tutor.sug4", "s6.tutor.sug5"];

export function TutorLog({
  tr,
  locale,
  program,
  name,
  emptyGoal,
  messages,
  busy,
  waiting,
  scroller,
  onScroll,
  fillDraft,
  onResend,
  onRate,
  onDelete,
}: {
  tr: (key: string, vars?: Record<string, string | number>) => string;
  locale: Locale;
  program: "ielts" | "toeic";
  name: string | null;
  emptyGoal: string | null;
  messages: ChatMessage[];
  busy: boolean;
  waiting: boolean;
  scroller: RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  fillDraft: (text: string) => void;
  onResend: () => void;
  onRate: (id: string, v: Parameters<Parameters<typeof ModelBubble>[0]["onRate"]>[0]) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div
      ref={scroller}
      onScroll={onScroll}
      role="log"
      aria-label={tr("s6.tutor.messages")}
      aria-live="polite"
      className="relative flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:p-5"
    >
      {messages.length === 0 ? (
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-2.5 px-2 py-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary-text">
            <Bot className="size-7" aria-hidden />
          </span>
          <h2 className="text-xl font-semibold leading-7">{name ? tr("s6.tutor.greeting", { name }) : tr("s6.tutor.greetingAnon")}</h2>
          {emptyGoal && <p className="text-sm text-muted-foreground">{emptyGoal}</p>}
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {SUGGESTIONS.map((k) => (
              <Chip key={k} onClick={() => fillDraft(tr(k))}>
                {tr(k)}
              </Chip>
            ))}
          </div>
        </div>
      ) : (
        messages.map((m, i) =>
          m.role === "user" ? (
            <div key={m.id} className="space-y-2">
              <UserBubble message={m} />
              {m.failed && <FailRow kind={m.failed} locale={locale} onRetry={onResend} />}
            </div>
          ) : m.text === "" && !m.stopped ? null : (
            <ModelBubble
              key={m.id}
              message={m}
              program={program}
              locale={locale}
              last={i === messages.length - 1 && !busy}
              onPick={fillDraft}
              onRate={(v) => onRate(m.id, v)}
              onDelete={() => onDelete(m.id)}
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
  );
}

function FailRow({ kind, locale, onRetry }: { kind: "quota" | "error"; locale: Locale; onRetry: () => void }) {
  const quota = kind === "quota";
  const Icon = quota ? Clock : AlertTriangle;
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2.5 text-sm",
        quota ? "bg-muted" : "border-destructive/30 bg-destructive/5",
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">{t(locale, quota ? "s6.tutor.quota" : "s6.tutor.error")}</span>
      <Button variant="outline" size="sm" onClick={onRetry} className="max-md:h-11">
        <RefreshCw />
        {t(locale, quota ? "s6.tutor.resend" : "s6.tutor.retry")}
      </Button>
    </div>
  );
}
