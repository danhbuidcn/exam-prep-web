"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lightbulb, X } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const LATER_DAYS = 7;
const keyOf = (id: string) => `suggestion-later:${id}`;

/** True while "Later" was pressed less than 7 days ago (kept in the browser only). */
export function isSnoozed(id: string, now = Date.now()): boolean {
  try {
    const at = Number(localStorage.getItem(keyOf(id)) ?? 0);
    return at > 0 && now - at < LATER_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

export type Suggestion = { id: string; title: string; body: string; action: { label: string; href: string }; links?: { label: string; href: string }[] };

/** F8 block 3: at most one suggestion; the first one not put off with "Later". */
export function SuggestionCard({ suggestions, locale }: { suggestions: Suggestion[]; locale: Locale }) {
  // The server renders the first suggestion (so it paints with the page and nothing shifts); the snooze state lives in localStorage, so after mount a snoozed one is swapped out.
  const [shown, setShown] = useState<Suggestion | null>(suggestions[0] ?? null);
  useEffect(() => setShown(suggestions.find((s) => !isSnoozed(s.id)) ?? null), [suggestions]);
  if (!shown) return null;
  const later = () => {
    try {
      localStorage.setItem(keyOf(shown.id), String(Date.now()));
    } catch {
      // Private mode: hide for this visit only.
    }
    setShown(suggestions.find((s) => s.id !== shown.id && !isSnoozed(s.id)) ?? null);
  };
  return (
    <section className="space-y-3 rounded-[20px] border border-primary/30 bg-primary/5 p-4 md:p-5" data-testid="suggestion">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/15 text-primary-text">
          <Lightbulb className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{shown.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{shown.body}</p>
        </div>
        <button type="button" onClick={later} aria-label={t(locale, "dash.later")} className="-m-2 inline-flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      {shown.links && (
        <ul className="flex flex-wrap gap-2">
          {shown.links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-11 items-center rounded-full border bg-card px-4 text-sm hover:bg-muted">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        <Link href={shown.action.href} className={cn("inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/85")}>
          {shown.action.label}
        </Link>
        <button type="button" onClick={later} className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium hover:bg-muted">
          {t(locale, "dash.later")}
        </button>
      </div>
    </section>
  );
}
