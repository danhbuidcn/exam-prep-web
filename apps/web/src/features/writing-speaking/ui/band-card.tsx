"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { card, chip } from "./writing-speaking-header";
import { band } from "./result-state";

export function BandCard({
  label,
  value,
  chips,
  cells,
  locale,
  below,
}: {
  label: string;
  value: number;
  chips: React.ReactNode[];
  cells: [string, number][];
  locale: Locale;
  below?: React.ReactNode;
}) {
  return (
    <section className={cn(card, "flex flex-col gap-4 sm:flex-row sm:items-stretch")}>
      <div className="flex shrink-0 flex-col justify-center rounded-2xl bg-primary/10 px-5 py-3 text-primary-text sm:min-w-36">
        <small className="text-xs font-semibold tracking-wide uppercase">
          {label} · {t(locale, "writingSpeaking.band")}
        </small>
        <b className="text-4xl font-bold tabular-nums">{band(value)}</b>
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {chips.map((c, i) => (
            <span key={i} className={cn(chip, "border-primary/30 bg-primary/5 text-primary-text")}>
              {c}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {cells.map(([name, v]) => (
            <div key={name} className="rounded-xl bg-muted px-3 py-2 text-center">
              <small className="block text-xs text-muted-foreground">{name}</small>
              <b className="text-lg tabular-nums">{band(v)}</b>
            </div>
          ))}
        </div>
        {below}
      </div>
    </section>
  );
}

export function StrongFocus({
  strengths,
  focus,
  locale,
}: {
  strengths: string[];
  focus: { criterion: string; comment: string };
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className={card}>
        <h2 className="mb-2 font-semibold">{tr("writingSpeaking.strongest")}</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {strengths.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
      <section className={card}>
        <h2 className="mb-2 font-semibold">{tr("writingSpeaking.focusNext")}</h2>
        <p className="text-sm">
          <b>{tr(`writingSpeaking.crit.${focus.criterion}`)}.</b> {focus.comment}
        </p>
      </section>
    </div>
  );
}

export function Criteria({
  items,
  locale,
}: {
  items: { key: string; band: number; comment: string; subs: [string, number][] }[];
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const [open, setOpen] = useState<Record<string, boolean>>({ [items[0]?.key ?? ""]: true });
  return (
    <section className={card}>
      <h2 className="mb-1 font-semibold">{tr("writingSpeaking.criteria4")}</h2>
      <div className="divide-y">
        {items.map((c) => (
          <div key={c.key} className="py-1">
            <button
              type="button"
              aria-expanded={Boolean(open[c.key])}
              onClick={() => setOpen((o) => ({ ...o, [c.key]: !o[c.key] }))}
              className="flex min-h-11 w-full items-center gap-3 text-left text-sm"
            >
              <span className="flex-1 font-medium">{tr(`writingSpeaking.crit.${c.key}`)}</span>
              <b className="tabular-nums">{band(c.band)}</b>
              <ChevronDown className={cn("size-4 transition-transform", open[c.key] && "rotate-180")} aria-hidden />
            </button>
            {open[c.key] && (
              <div className="space-y-2 pb-3 text-sm">
                <p>{c.comment}</p>
                {c.subs.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {c.subs.map(([name, v]) => (
                      <li key={name} className="flex min-w-36 items-center justify-between gap-3 rounded-lg bg-muted px-3 py-1.5 text-xs">
                        <span>{tr(`writingSpeaking.sub.${name}`)}</span>
                        <b className="tabular-nums">{v}</b>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-xs text-muted-foreground">{tr("writingSpeaking.subNote")}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
