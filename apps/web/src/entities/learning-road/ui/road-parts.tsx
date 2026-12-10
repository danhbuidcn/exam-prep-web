"use client";

import Link from "next/link";
import {
  AudioLines,
  Award,
  BookOpen,
  Check,
  Flag,
  Headphones,
  Languages,
  Mic,
  PenLine,
  Repeat,
  Search,
  SpellCheck,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { RoadItem } from "@exam-prep/core";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { itemDetail, itemTitle } from "../model/road-helpers";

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

export function itemTone(item: Pick<RoadItem, "kind">): string {
  return TONE[item.kind] ?? "k-p";
}

export function Ring({ total, done }: { total: number; done: number }) {
  if (!total) return null;
  const circumference = 2 * Math.PI * 46;
  const gap = total > 1 ? 7 : 0;
  const segment = circumference / total;
  const on: string[] = [];
  for (let i = 0; i < done; i++)
    on.push((segment - gap).toFixed(2), i < done - 1 ? String(gap) : (circumference - done * segment + gap).toFixed(2));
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
