import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import {
  AudioLines,
  BookOpen,
  CalendarCheck,
  Headphones,
  Languages,
  Mic,
  NotebookPen,
  PenLine,
  Repeat,
  Search,
  SpellCheck,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { PlanItemView, PlanKind, SkillCode } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const card = "rounded-[20px] border bg-card shadow-[0_4px_12px_rgba(47,45,51,.06)]";
export const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold disabled:opacity-50";
export const btnPrimary = cn(btn, "bg-primary text-primary-foreground hover:bg-primary/85");
export const btnOutline = cn(btn, "border bg-card hover:bg-muted");
export const chip = "inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium";

/** Text and soft background of each skill (design-system skill tokens). */
export const SKILL_TONE: Record<SkillCode, { text: string; bg: string; dot: string }> = {
  r: { text: "text-skill-r", bg: "bg-skill-r/15", dot: "bg-skill-r" },
  l: { text: "text-skill-l", bg: "bg-skill-l/15", dot: "bg-skill-l" },
  w: { text: "text-skill-w", bg: "bg-skill-w/15", dot: "bg-skill-w" },
  s: { text: "text-skill-s", bg: "bg-skill-s/15", dot: "bg-skill-s" },
};

const KIND_ICON: Record<PlanKind, LucideIcon> = {
  vocab_review: Repeat,
  vocab_new: Languages,
  grammar: SpellCheck,
  grammar_check: Search,
  error_log: NotebookPen,
  reading: BookOpen,
  listening: Headphones,
  writing_t1: PenLine,
  writing_t2: PenLine,
  speaking: Mic,
  shadowing: AudioLines,
  pronunciation: AudioLines,
  dictation: Headphones,
  rewrite: PenLine,
  collocation: Languages,
  weekly_check: CalendarCheck,
  milestone_check: Trophy,
  writing_sentence: PenLine,
  writing_paragraph: PenLine,
  listening_graded: Headphones,
  reading_graded: BookOpen,
  foundation_check: CalendarCheck,
  question_type_lesson: BookOpen,
};

export const kindIcon = (kind: PlanKind) => KIND_ICON[kind] ?? BookOpen;

/** Name of a task: the picked test when there is one, else the kind. */
export function taskTitle(locale: Locale, item: Pick<PlanItemView, "kind" | "skill" | "contentTitle">): string {
  const kind = fill(t(locale, `kind.${item.kind}`), { skill: item.skill ? t(locale, `skill.${item.skill}`) : "" });
  return item.contentTitle ? `${kind} · ${item.contentTitle}` : kind;
}

/** Where "Start" goes for a task. */
export function taskHref(item: Pick<PlanItemView, "kind" | "skill" | "contentRef" | "contentParts">): string {
  switch (item.kind) {
    case "vocab_review":
      return "/ielts/vocab/review";
    case "vocab_new":
    case "collocation":
      return "/ielts/vocab";
    case "grammar":
      return "/ielts/grammar";
    case "grammar_check":
      return "/ielts/grammar/check";
    case "dictation":
      return "/ielts/dictation";
    case "error_log":
      return "/ielts/error-log";
    case "milestone_check":
      return "/ielts/exam";
    case "reading":
    case "listening":
    case "weekly_check": {
      const skill = item.skill === "l" ? "listening" : "reading";
      if (!item.contentRef) return "/ielts/mock-tests";
      const parts = item.contentParts.length ? `?parts=${item.contentParts.join(",")}` : "";
      return `/ielts/${skill}/${item.contentRef}${parts}`;
    }
    default:
      return "/ielts/mock-tests";
  }
}

/** Band with one decimal (5 → "5.0"). */
export const band = (n: number | null | undefined) => (n == null ? "—" : n.toFixed(1));

/** Progress ring (design system: SVG 48–96, stroke 6, value in the middle). */
export function Ring({ value, size = 56, label, done, labelClassName }: { value: number; size?: number; label: string; done?: boolean; labelClassName?: string }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const share = Math.max(0, Math.min(1, value));
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={6} className="stroke-muted" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - share)}
          className={done ? "stroke-success" : "stroke-primary"}
        />
      </svg>
      <span className={cn("absolute text-xs font-semibold tabular-nums", labelClassName)}>{label}</span>
    </span>
  );
}

/** Shown in place of a block whose data failed to load; the other blocks still render. */
export function BlockError({ locale, href }: { locale: Locale; href: string }) {
  return (
    <div className={cn(card, "flex flex-wrap items-center justify-between gap-3 p-4")} role="alert">
      <span className="text-sm text-muted-foreground">{t(locale, "plan.loadFailed")}</span>
      <Link href={href} className={btnOutline}>
        {t(locale, "plan.retry")}
      </Link>
    </div>
  );
}

/** Bar towards a target (0–100). */
export function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <span className={cn("block h-full rounded-full bg-primary", className)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </span>
  );
}

/** Settled value, or null when the call failed (the block then shows BlockError). */
export async function settle<T>(promise: Promise<T>): Promise<T | null> {
  try {
    return await promise;
  } catch (e) {
    // Redirects (expired session) must still propagate.
    unstable_rethrow(e);
    console.error(e);
    return null;
  }
}
