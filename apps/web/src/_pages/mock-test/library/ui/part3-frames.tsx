"use client";

import Link from "next/link";
import { useState } from "react";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

export function P3Frames({ items, locale }: { items: { key: string; href: string | null }[]; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [sel, setSel] = useState<string | null>(null);
  const picked = items.find((x) => x.key === sel);
  return (
    <section className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5">
      <h2 className="text-lg font-semibold">{tr("writingSpeaking.p3Types")}</h2>
      <div role="group" aria-label={tr("writingSpeaking.p3Types")} className="flex flex-wrap gap-2">
        {items.map((x) => (
          <button
            key={x.key}
            type="button"
            aria-pressed={sel === x.key}
            onClick={() => setSel(x.key)}
            className={cn(
              "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm",
              sel === x.key ? "border-primary bg-primary/10 font-medium text-primary-text" : "bg-card hover:bg-muted",
            )}
          >
            {tr(`writingSpeaking.cat.${x.key}`)}
          </button>
        ))}
      </div>
      {picked ? (
        <p className="rounded-xl bg-primary/10 px-3 py-2 text-sm">
          <b>{tr(`writingSpeaking.cat.${picked.key}`)}:</b> <span className="italic">{tr(`writingSpeaking.frame.${picked.key}`)}</span>{" "}
          {picked.href && (
            <Link href={picked.href} scroll={false} className="font-medium text-primary-text underline-offset-2 hover:underline">
              {tr("writingSpeaking.p3Practice")}
            </Link>
          )}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">{tr("writingSpeaking.p3Pick")}</p>
      )}
    </section>
  );
}
