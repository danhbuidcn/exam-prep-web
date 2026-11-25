"use client";

import Link from "next/link";
import { AudioLines, Award, BookOpen, Check, Flag, Flame, Headphones, Languages, Layers, Mic, PenLine, Repeat, Search, SpellCheck, Star, Target, Trophy, X, type LucideIcon } from "lucide-react";
import type { RoadHeader, RoadItem, RoadMilestone, RoadStep, RoadUnit } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { itemDetail, itemTitle, stepName, TIER_CLASS, tierName, type TierCode } from "./helpers";

const KIND_ICON: Record<string, LucideIcon> = {
  diagnostic: Target,
  vocab_review: Repeat,
  vocab_new: Languages,
  collocation: Languages,
  grammar: SpellCheck,
  grammar_check: Search,
  reading: BookOpen,
  listening: Headphones,
  dictation: Headphones,
  weekly_check: Award,
  foundation_check: Flag,
  milestone_check: Trophy,
  writing_t1: PenLine,
  writing_t2: PenLine,
  writing_sentence: PenLine,
  writing_paragraph: PenLine,
  speaking: Mic,
  pronunciation: AudioLines,
  listening_graded: Headphones,
  reading_graded: BookOpen,
  question_type_lesson: BookOpen,
};

const TONE: Record<string, string> = {
  reading: "k-r",
  reading_graded: "k-r",
  question_type_lesson: "k-r",
  listening: "k-l",
  listening_graded: "k-l",
  dictation: "k-l",
  writing_t1: "k-w",
  writing_t2: "k-w",
  writing_sentence: "k-w",
  writing_paragraph: "k-w",
  speaking: "k-s",
  pronunciation: "k-n",
  weekly_check: "k-a",
  foundation_check: "k-a",
  milestone_check: "k-a",
};

/** Tone of an item: skill colour (Reading, Listening, Writing, Speaking, pronunciation), `k-a` for checks, else primary. */
export function itemTone(item: Pick<RoadItem, "kind">): string {
  return TONE[item.kind] ?? "k-p";
}

/** Segmented ring around the current step: one segment per item, filled = done. */
export function Ring({ total, done }: { total: number; done: number }) {
  if (!total) return null;
  const circumference = 2 * Math.PI * 46;
  const gap = total > 1 ? 7 : 0;
  const segment = circumference / total;
  const on: string[] = [];
  for (let i = 0; i < done; i++) on.push((segment - gap).toFixed(2), i < done - 1 ? String(gap) : (circumference - done * segment + gap).toFixed(2));
  return (
    <svg className="rn-ring" viewBox="0 0 100 100" aria-hidden>
      <circle className="rr-b" cx="50" cy="50" r="46" strokeDasharray={`${(segment - gap).toFixed(2)} ${gap}`} />
      {done > 0 && <circle className="rr-on" cx="50" cy="50" r="46" strokeDasharray={on.join(" ")} />}
    </svg>
  );
}

export function ItemRow({ item, suggested, locale }: { item: RoadItem; suggested: boolean; locale: Locale }) {
  const Icon = item.done ? Check : (KIND_ICON[item.kind] ?? BookOpen);
  return (
    <li className={cn("rwi", suggested && "lit", item.done && "ok")} data-testid="road-item" data-item={item.id}>
      <span className={cn("rsh-ic sm", itemTone(item), item.done && "on")}>
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <span className="rwi-t">
        <b>
          {itemTitle(locale, item)}
          {suggested && <span className="rsug">{t(locale, "road.suggest")}</span>}
        </b>
        <small>{itemDetail(locale, item)}</small>
      </span>
      {item.href ? (
        <Link href={item.href} prefetch={false} className={cn("btn sm", item.done ? "ghost" : suggested ? "pri" : "out")}>
          {t(locale, item.done ? "road.redo" : "road.start")}
        </Link>
      ) : null}
    </li>
  );
}

/** Content of a step: header, progress, today's goal, items. Shared by the popover (< 1024) and the right column (≥ 1024). */
export function StepBody({
  step,
  next,
  header,
  milestones,
  locale,
  tier,
  unit,
  topic,
  panel,
  isCurrent,
  onClose,
  onSkipDiagnostic,
  onBackToCurrent,
  current,
}: {
  step: RoadStep;
  next: RoadStep | null;
  header: RoadHeader;
  milestones: RoadMilestone[];
  locale: Locale;
  tier: TierCode;
  unit: Pick<RoadUnit, "index" | "retry">;
  topic: string;
  panel: boolean;
  isCurrent: boolean;
  onClose?: () => void;
  onSkipDiagnostic: () => void;
  onBackToCurrent?: () => void;
  current: RoadStep | null;
}) {
  const full = step.state === "done";
  const met = header.todayDone > 0;
  const suggestedId = isCurrent ? step.items.find((i) => !i.done)?.id : undefined;
  const id = panel ? "rsp-t" : "rsh-t";
  const hasDiagnostic = step.items.some((i) => i.kind === "diagnostic" && !i.done);
  // The trophy and the check at the end of a retry unit list the 3 conditions of their milestone.
  const checkOf = step.milestone ?? (step.type === "check" ? step.retryOf : null);
  const ms = checkOf ? milestones[checkOf - 1] : null;
  const caption = step.milestone
    ? fill(t(locale, "road.msCaption"), { m: step.milestone, b: ms!.band.toFixed(1), u: unit.index })
    : unit.retry
      ? fill(t(locale, "road.retryTag"), { m: unit.retry.m })
      : fill(t(locale, step.type === "learn" ? "road.stepCaption" : "road.stepCaptionNo"), { u: unit.index, tier: tierName(locale, tier), topic: t(locale, `road.topic.${topic}`), n: step.no });
  const opens = ms ? (ms.m < milestones.length ? fill(t(locale, "road.msOpenNext"), { m: ms.m + 1 }) : t(locale, "road.msOpenEnd")) : null;
  return (
    <>
      <div className="rsh-h">
        <span className={cn("rsh-ic", step.type !== "learn" ? "k-a" : cn("uic", unit.retry ? "u-v" : TIER_CLASS[tier]))}>
          {full ? <Check className="size-6" aria-hidden /> : step.type === "check" || step.type === "milestone" ? <Trophy className="size-6" aria-hidden /> : <Star className="size-6" aria-hidden />}
        </span>
        <div className="rsh-tt">
          <small>{caption}</small>
          <h2 id={id}>{stepName(locale, step)}</h2>
        </div>
        {!panel && onClose && (
          <button type="button" className="ibtn" onClick={onClose} aria-label={t(locale, "road.close")}>
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>
      <div className={cn("rgoal", full && "ok")}>
        <span className="rgoal-b" aria-hidden>
          {Array.from({ length: step.total }, (_, i) => (
            <i key={i} className={i < step.done ? "on" : ""} />
          ))}
        </span>
        <span className="rgoal-t">
          {full ? (
            <>
              <Check className="size-4" aria-hidden />
              {fill(t(locale, "road.stepAllDone"), { y: step.total })}
            </>
          ) : (
            <>
              <b>{step.done}/{step.total}</b> {opens ? `${t(locale, "road.itemsShort")} · ${opens}` : fill(t(locale, "road.itemsToOpen"), { next: next ? stepName(locale, next) : t(locale, "road.nextUnit") })}
            </>
          )}
        </span>
      </div>
      {isCurrent && !panel && (
        <p className={cn("rsh-day", met && "ok")}>
          {met ? <Check className="size-4" aria-hidden /> : <Flame className="size-4" aria-hidden />}
          {met ? fill(t(locale, "road.todayMetDays"), { n: header.streak }) : t(locale, "road.todayAny")}
        </p>
      )}
      {ms && (
        <ul className="rmsc" data-testid="milestone-conds">
          <li>
            <Target className="size-3.5" aria-hidden />
            {fill(t(locale, "road.msCond.overall"), { b: ms.band.toFixed(1) })}
          </li>
          <li>
            <Layers className="size-3.5" aria-hidden />
            {fill(t(locale, "road.msCond.skills"), { b: (ms.band - 0.5).toFixed(1) })}
          </li>
          <li>
            <Languages className="size-3.5" aria-hidden />
            {fill(t(locale, "road.msCond.words"), { n: ms.words.toLocaleString(locale === "vi" ? "vi-VN" : "en-GB"), x: header.words.toLocaleString(locale === "vi" ? "vi-VN" : "en-GB") })}
          </li>
        </ul>
      )}
      <ul className="rwl rsh-l">
        {step.items.map((item) => (
          <ItemRow key={item.id} item={item} suggested={item.id === suggestedId} locale={locale} />
        ))}
      </ul>
      {hasDiagnostic && (
        <button type="button" className="btn ghost wide" onClick={onSkipDiagnostic}>
          {t(locale, "road.skipDiagnostic")}
        </button>
      )}
      {panel && !isCurrent && current && onBackToCurrent && (
        <button type="button" className="btn ghost sm" onClick={onBackToCurrent}>
          ‹ {fill(t(locale, "road.backToStep"), { step: stepName(locale, current) })}
        </button>
      )}
    </>
  );
}

