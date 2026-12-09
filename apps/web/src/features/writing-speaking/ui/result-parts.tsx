"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ChevronDown, ChevronLeft, Clock, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { s3Action } from "@/shared/api";
import { s4Action } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { card, chip, primaryBtn } from "./writing-speaking-header";

export const band = (b: number) => Number(b).toFixed(1);

export function BackLink({ locale }: { locale: Locale }) {
  return (
    <Link href="/ielts/feedback" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" aria-hidden />
      {t(locale, "s4.feedbackBack")}
    </Link>
  );
}

export function Poller({ path, active }: { path: string; active: boolean }) {
  const router = useRouter();
  const busy = useRef(false);
  useEffect(() => {
    if (!active) return;
    const run = async () => {
      if (busy.current) return;
      busy.current = true;
      try {
        await s4Action("POST", path);
        router.refresh();
      } catch {
      } finally {
        busy.current = false;
      }
    };
    void run();
    const id = setInterval(run, 15_000);
    return () => clearInterval(id);
  }, [active, path, router]);
  return null;
}

export function StateCard({
  state,
  locale,
  reason,
  regrade,
  extra,
}: {
  state: "grading" | "quota" | "nokey" | "failed" | "waiting_whisper" | "none" | "too_short";
  locale: Locale;
  reason?: string | null;
  regrade?: { path: string; body?: unknown };
  extra?: React.ReactNode;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [pending, start] = useTransition();
  const title =
    state === "grading"
      ? tr("s4.grading")
      : state === "quota"
        ? tr("s4.quotaTitle")
        : state === "nokey"
          ? tr("s4.noKeyTitle")
          : state === "failed"
            ? fill(tr("s4.failedTitle"), { reason: tr(`s4.reason.${reason ?? "unknown"}`) })
            : state === "waiting_whisper"
              ? tr("s4.waitWhisperTitle")
              : state === "none"
                ? tr("s4.noneTitle")
                : tr("s4.shortTitle");
  const hint =
    state === "grading"
      ? tr("s4.gradingHint")
      : state === "quota"
        ? tr("s4.quotaHint")
        : state === "nokey"
          ? tr("s4.noKeyHint")
          : state === "waiting_whisper"
            ? tr("s4.waitWhisperHint")
            : state === "none"
              ? tr("s4.noneHint")
              : null;
  const Icon = state === "grading" ? Clock : AlertTriangle;
  return (
    <section
      role="status"
      className={cn(card, "flex flex-col items-center gap-3 py-8 text-center", state === "failed" && "border-destructive/40")}
    >
      <Icon
        className={cn(
          "size-8",
          state === "grading" ? "animate-pulse text-primary-text" : state === "failed" ? "text-destructive" : "text-warning",
        )}
        aria-hidden
      />
      <h2 className="text-lg font-semibold">{title}</h2>
      {hint && <p className="max-w-lg text-sm text-muted-foreground">{hint}</p>}
      {state === "waiting_whisper" && <code className="rounded-lg bg-muted px-3 py-1.5 text-xs">{tr("s4.whisperCmd")}</code>}
      {extra}
      {state === "failed" && regrade && (
        <button
          type="button"
          className={primaryBtn}
          disabled={pending}
          onClick={() =>
            start(async () => {
              try {
                await s4Action("POST", regrade.path, regrade.body);
                toast.success(tr("s4.regradeSent"));
                router.refresh();
              } catch {
                toast.error(tr("s4.checkFailed"));
              }
            })
          }
        >
          <RotateCcw className="size-4" aria-hidden />
          {tr("s4.regrade")}
        </button>
      )}
    </section>
  );
}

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
          {label} · {t(locale, "s4.band")}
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
        <h2 className="mb-2 font-semibold">{tr("s4.strongest")}</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {strengths.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
      <section className={card}>
        <h2 className="mb-2 font-semibold">{tr("s4.focusNext")}</h2>
        <p className="text-sm">
          <b>{tr(`s4.crit.${focus.criterion}`)}.</b> {focus.comment}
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
      <h2 className="mb-1 font-semibold">{tr("s4.criteria4")}</h2>
      <div className="divide-y">
        {items.map((c) => (
          <div key={c.key} className="py-1">
            <button
              type="button"
              aria-expanded={Boolean(open[c.key])}
              onClick={() => setOpen((o) => ({ ...o, [c.key]: !o[c.key] }))}
              className="flex min-h-11 w-full items-center gap-3 text-left text-sm"
            >
              <span className="flex-1 font-medium">{tr(`s4.crit.${c.key}`)}</span>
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
                        <span>{tr(`s4.sub.${name}`)}</span>
                        <b className="tabular-nums">{v}</b>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-xs text-muted-foreground">{tr("s4.subNote")}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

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
      <h2 className="mb-2 font-semibold">{fill(tr("s4.towards"), { b: band(Math.min(9, overall + 0.5)) })}</h2>
      <ol className="list-decimal space-y-2 pl-5 text-sm">
        {items.map((i) => (
          <li key={i.title}>
            <b>{i.title}</b>
            {i.priority && <span className={cn(chip, "ml-2 border-warning/40 bg-warning/10 text-warning")}>{tr("s4.priority")}</span>}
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
        {tr("s4.tipWeakest")} <b>{weakest}</b>
      </p>
      <Link href="/ielts/plan" className={primaryBtn}>
        {tr("s4.toPlan")}
      </Link>
    </section>
  );
}

export function Distribution({ dist, locale }: { dist: Record<string, number>; locale: Locale }) {
  const keys = ["A1", "A2", "B1", "B2", "C1", "C2"];
  if (!Object.keys(dist).length) return null;
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{t(locale, "s4.distribution")}</h3>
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
            await s3Action("POST", "/ielts/vocab/words", {
              kind: text.includes(" ") ? "collocation" : "word",
              text,
              source: "feedback",
              sourceTitle,
            });
            setSaved(true);
            toast.success(tr("s4.saveWord"), { description: text });
          } catch {
            toast.error(tr("s4.saveFailed"));
          }
        })
      }
      className={cn("rounded-full border px-3 py-1 text-xs", saved ? "border-success/40 text-success" : "hover:bg-muted")}
    >
      {saved ? "✓" : "+"} {text}
    </button>
  );
}
