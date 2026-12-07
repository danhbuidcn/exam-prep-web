"use client";

import Link from "next/link";
import { useState } from "react";
import { Bookmark, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { s3Action } from "@/app/(app)/ielts/s3-actions";
import { storedRate } from "@/components/take/audio";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { LibraryItem, WordKind } from "./types";

/** Speaks a word with the browser voice (no audio files exist), at the speed the learner picked unless `rate` is given. */
export function say(text: string, lang: "en-GB" | "en-US", rate = storedRate()) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    const voice = synth.getVoices().find((v) => v.lang === lang);
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
  } catch {
    // speech not supported: nothing to do
  }
}

export function ListenButtons({ text, locale }: { text: string; locale: Locale }) {
  return (
    <div className="flex gap-1">
      {(["UK", "US"] as const).map((accent) => (
        <button
          key={accent}
          type="button"
          onClick={() => say(text, accent === "UK" ? "en-GB" : "en-US")}
          aria-label={fill(t(locale, "vocab.listen"), { accent })}
          className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-medium hover:bg-muted max-md:h-11 max-md:px-3"
        >
          <Play className="size-3" aria-hidden />
          {accent}
        </button>
      ))}
    </div>
  );
}

/** Small pill (CEFR level, status). */
export function Chip({ children, tone = "primary", className }: { children: React.ReactNode; tone?: "primary" | "success" | "warning" | "muted"; className?: string }) {
  const tones = {
    primary: "bg-primary/10 text-primary-text",
    success: "bg-success/12 text-success",
    warning: "bg-warning/15 text-warning",
    muted: "bg-muted text-muted-foreground",
  };
  return <span className={cn("inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-medium", tones[tone], className)}>{children}</span>;
}

/** Row of filter chips (mockup `.fchip`). Scrolls inside the row on phones. */
export function FilterChips<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; disabled?: boolean }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="-mx-4 flex gap-2 overflow-x-auto scroll-fade-x px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          disabled={o.disabled}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-9 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-sm max-md:h-11",
            o.value === value ? "border-primary bg-primary/10 font-medium text-primary-text" : "border-border bg-card hover:bg-muted",
            o.disabled && "cursor-not-allowed opacity-45 hover:bg-card",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Pill switch whose items are links (tabs that change the URL). */
export function LinkSwitch({ label, items }: { label: string; items: { href: string; label: React.ReactNode; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="flex max-w-full gap-1 overflow-x-auto scroll-fade-x rounded-full bg-muted p-1 sm:w-fit">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium max-md:min-h-11",
            item.active ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** "Xem thêm N" button at the end of a long list. */
export function ShowMore({ left, onClick, pending, locale }: { left: number; onClick: () => void; pending?: boolean; locale: Locale }) {
  if (left <= 0) return null;
  return (
    <div className="flex justify-center">
      <Button variant="card" size="form" className="px-8 max-md:w-full max-md:h-11" disabled={pending} onClick={onClick}>
        {fill(t(locale, "vocab.showMore"), { n: Math.min(30, left) })}
      </Button>
    </div>
  );
}

export function EmptyCard({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[20px] border bg-card px-6 py-10 text-center">
      <p className="text-muted-foreground">{text}</p>
      {children}
    </div>
  );
}

/** Known · learning share of a list (green · amber). */
export function ProgressBar3({ known, learning, total }: { known: number; learning: number; total: number }) {
  const pct = (n: number) => `${total ? Math.round((n / total) * 100) : 0}%`;
  return (
    <span className="flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
      <i className="block h-full bg-success" style={{ width: pct(known) }} />
      <i className="block h-full bg-amber-500" style={{ width: pct(learning) }} />
    </span>
  );
}

/** Bookmark button: saves a library item to "Từ của tôi" or removes it. */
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
        await s3Action("DELETE", `/ielts/vocab/words/${savedId}`);
        setSavedId(null);
        toast(tr("vocab.unsaved"));
      } else {
        const { id } = await s3Action<{ id: string }>("POST", "/ielts/vocab/words", { kind, contentRef, source });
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

/** Word card of the library and deck lists. */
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

/** "Lỗi tải" box with a retry link (reloads the current URL). */
export function LoadError({ locale, href }: { locale: Locale; href: string }) {
  return (
    <EmptyCard text={t(locale, "vocab.loadError")}>
      <a href={href} className="inline-flex h-11 items-center rounded-2xl border border-input bg-card px-5 text-sm font-medium hover:bg-muted">
        {t(locale, "vocab.retry")}
      </a>
    </EmptyCard>
  );
}
