"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { learningApiAction } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { card, chip, primaryBtn } from "./writing-speaking-header";
import { band } from "./result-state";

export function Towards({
  overall,
  items,
  locale,
}: {
  overall: number;
  items: { title: string; detail: React.ReactNode; priority: boolean }[];
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  return (
    <section className={card}>
      <h2 className="mb-2 font-semibold">{fill(tr("writingSpeaking.towards"), { b: band(Math.min(9, overall + 0.5)) })}</h2>
      <ol className="list-decimal space-y-2 pl-5 text-sm">
        {items.map((i) => (
          <li key={i.title}>
            <b>{i.title}</b>
            {i.priority && (
              <span className={cn(chip, "ml-2 border-warning/40 bg-warning/10 text-warning")}>{tr("writingSpeaking.priority")}</span>
            )}
            <div className="text-muted-foreground">{i.detail}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TipBox({ weakest, locale }: { weakest: string; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <section className={cn(card, "flex flex-wrap items-center justify-between gap-3")}>
      <p className="text-sm">
        {tr("writingSpeaking.tipWeakest")} <b>{weakest}</b>
      </p>
      <Link href="/ielts/plan" className={primaryBtn}>
        {tr("writingSpeaking.toPlan")}
      </Link>
    </section>
  );
}

export function Distribution({ dist, locale }: { dist: Record<string, number>; locale: Locale }) {
  const keys = ["A1", "A2", "B1", "B2", "C1", "C2"];
  if (!Object.keys(dist).length) return null;
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{t(locale, "writingSpeaking.distribution")}</h3>
      <div className="flex h-28 items-end gap-2">
        {keys.map((k) => (
          <div key={k} className="flex flex-1 flex-col items-center gap-1 text-xs">
            <b className="tabular-nums">{dist[k] ?? 0}%</b>
            <i className="w-full rounded-t-md bg-primary/70" style={{ height: `${Math.max(2, (dist[k] ?? 0) * 1.4)}px` }} />
            <small className="text-muted-foreground">{k}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SaveChip({ text, sourceTitle, locale }: { text: string; sourceTitle: string; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={saved || pending}
      onClick={() =>
        start(async () => {
          try {
            await learningApiAction("POST", "/ielts/vocab/words", {
              kind: text.includes(" ") ? "collocation" : "word",
              text,
              source: "feedback",
              sourceTitle,
            });
            setSaved(true);
            toast.success(tr("writingSpeaking.saveWord"), { description: text });
          } catch {
            toast.error(tr("writingSpeaking.saveFailed"));
          }
        })
      }
      className={cn("rounded-full border px-3 py-1 text-xs", saved ? "border-success/40 text-success" : "hover:bg-muted")}
    >
      {saved ? "✓" : "+"} {text}
    </button>
  );
}
