"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { Button } from "@/shared/ui";
import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { say } from "../model/say-word";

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

export function Chip({
  children,
  tone = "primary",
  className,
}: {
  children: React.ReactNode;
  tone?: "primary" | "success" | "warning" | "muted";
  className?: string;
}) {
  const tones = {
    primary: "bg-primary/10 text-primary-text",
    success: "bg-success/12 text-success",
    warning: "bg-warning/15 text-warning",
    muted: "bg-muted text-muted-foreground",
  };
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-medium", tones[tone], className)}>
      {children}
    </span>
  );
}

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
    <div
      role="group"
      aria-label={label}
      className="-mx-4 flex gap-2 overflow-x-auto scroll-fade-x px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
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

export function ProgressBar3({ known, learning, total }: { known: number; learning: number; total: number }) {
  const pct = (n: number) => `${total ? Math.round((n / total) * 100) : 0}%`;
  return (
    <span className="flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
      <i className="block h-full bg-success" style={{ width: pct(known) }} />
      <i className="block h-full bg-amber-500" style={{ width: pct(learning) }} />
    </span>
  );
}

export function LoadError({ locale, href }: { locale: Locale; href: string }) {
  return (
    <EmptyCard text={t(locale, "vocab.loadError")}>
      <a
        href={href}
        className="inline-flex h-11 items-center rounded-2xl border border-input bg-card px-5 text-sm font-medium hover:bg-muted"
      >
        {t(locale, "vocab.retry")}
      </a>
    </EmptyCard>
  );
}
