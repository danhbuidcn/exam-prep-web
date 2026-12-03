"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { AudioLines, Award, BookOpen, Check, Flag, Headphones, Languages, Lock, Mic, PenLine, Repeat, SkipForward, SpellCheck, Star, Trophy, X, type LucideIcon } from "lucide-react";
import type { MapDay, MapItem, MapUnit, RoadMapData } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { TIER_CLASS } from "./helpers";

type Skill = "p" | "r" | "l" | "w" | "s" | "a" | "n";
/** Item kind → skill colour (`k-*` in road.css) and icon. */
const KIND: Record<string, [Skill, LucideIcon]> = {
  pronunciation: ["n", AudioLines], grammar: ["p", SpellCheck], grammar_check: ["p", SpellCheck], vocab_new: ["p", Languages], vocab_review: ["p", Repeat],
  reading: ["r", BookOpen], reading_graded: ["r", BookOpen], question_type_lesson: ["r", BookOpen], listening: ["l", Headphones], listening_graded: ["l", Headphones],
  dictation: ["l", Headphones], shadowing: ["l", Headphones], speaking: ["s", Mic], speaking_p1: ["s", Mic], mistake_log: ["p", Repeat],
  writing_task1: ["w", PenLine], writing_task2: ["w", PenLine], writing_sentence: ["w", PenLine], writing_paragraph: ["w", PenLine], writing_rewrite: ["w", PenLine],
  weekly_check: ["a", Award], foundation_check: ["a", Flag], milestone_check: ["a", Trophy],
};

/** Name of a unit's topic: the translated one when there is, else the Vietnamese name from the curriculum. */
export function topicName(locale: Locale, unit: Pick<MapUnit, "topic" | "topicVi">): string {
  const key = `road.topic.${unit.topic}`;
  const text = t(locale, key);
  return text === key ? unit.topicVi : text;
}
export const tierLabel = (locale: Locale, tier: string) => t(locale, `tier.${tier}`);
export const tierClass = (tier: string) => TIER_CLASS[tier as keyof typeof TIER_CLASS];

function ItemRow({ item, state, href, suggested, locale }: { item: MapItem; state: MapDay["state"]; href: string | null; suggested: boolean; locale: Locale }) {
  const [skill, Icon] = KIND[item.kind] ?? (["p", Star] as [Skill, LucideIcon]);
  const done = item.done;
  return (
    <li className={cn("rwi", suggested && "lit", done && "ok")} data-testid="map-item" data-item={item.key}>
      <span className={cn("rsh-ic sm", `k-${skill}`, done && "on")}>
        {done ? <Check className="size-[18px]" aria-hidden /> : <Icon className="size-[18px]" aria-hidden />}
      </span>
      <span className="rwi-t">
        <b>
          {item.title}
          {suggested && <span className="rsug">{t(locale, "map.suggest")}</span>}
        </b>
        <small>
          {fill(t(locale, "map.minutes"), { n: item.minutes })} · {t(locale, item.required ? "map.required" : "map.extra")}
        </small>
      </span>
      {state === "current" &&
        (done ? (
          <span className="rwi-lk">
            <Check className="size-3.5" aria-hidden />
            {t(locale, "map.itemDone")}
          </span>
        ) : href ? (
          <Link href={href} prefetch={false} className={cn("btn sm", suggested ? "pri" : "out")}>
            {t(locale, "map.start")}
          </Link>
        ) : null)}
    </li>
  );
}

/** Content of a day card: shared by the popover under the node (< 1024) and the right column (≥ 1024). */
export function DayCard({ map, day, unit, hrefs, panel, onClose, onBack, locale }: { map: RoadMapData; day: MapDay; unit: MapUnit; hrefs: Record<string, string>; panel: boolean; onClose?: () => void; onBack?: () => void; locale: Locale }) {
  const all = day.done === day.items.length;
  const next = day.state === "current" ? day.items.findIndex((i) => !i.done) : -1;
  const TitleIcon = day.state === "done" || all ? Check : day.kind === "milestone" ? Trophy : day.kind === "check" ? Flag : Star;
  const headTone = day.kind === "milestone" || day.kind === "check" || day.kind === "review" ? "k-a" : cn("uic", tierClass(unit.tier));
  return (
    <>
      <div className="rsh-h">
        <span className={cn("rsh-ic", headTone)}>
          <TitleIcon className="size-6" aria-hidden />
        </span>
        <div className="rsh-tt">
          <small>{fill(t(locale, "map.cardCaption"), { u: unit.unit, tier: tierLabel(locale, unit.tier), topic: topicName(locale, unit) })}</small>
          <h2 id={panel ? "rsp-t" : "rsh-t"}>{fill(t(locale, "map.cardTitle"), { n: day.day, title: day.title })}</h2>
        </div>
        {!panel && onClose && (
          <button type="button" className="ibtn" onClick={onClose} aria-label={t(locale, "map.close")}>
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>
      <div className={cn("rgoal", all && "ok")}>
        <span className="rgoal-b" aria-hidden>
          {day.items.map((item, i) => (
            <i key={i} className={i < day.done ? "on" : ""} />
          ))}
        </span>
        <span className="rgoal-t">
          {day.state === "skipped" ? (
            <>
              <SkipForward className="size-4" aria-hidden />
              {t(locale, "map.cardSkipped")}
            </>
          ) : all ? (
            <>
              <Check className="size-4" aria-hidden />
              {fill(t(locale, "map.cardAllDone"), { n: day.items.length })}
            </>
          ) : (
            <>
              <b>
                {day.done}/{day.items.length}
              </b>{" "}
              {t(locale, day.reached ? "map.cardReached" : "map.cardNeed")}
            </>
          )}
        </span>
      </div>
      {day.goal && <p className="r7-goal">{day.goal}</p>}
      <ul className="rwl rsh-l">
        {day.items.map((item, i) => (
          <ItemRow key={item.key} item={item} state={day.state} href={hrefs[item.key] ?? null} suggested={i === next} locale={locale} />
        ))}
      </ul>
      {panel && onBack && day.day !== map.current && !map.finished && (
        <button type="button" className="btn ghost sm" onClick={onBack}>
          ‹ {fill(t(locale, "map.backToCurrent"), { n: map.current })}
        </button>
      )}
    </>
  );
}

/** The 36 units grouped by milestone; the open one is scrolled into view. */
export function UnitPicker({ map, unit, onPick, locale }: { map: RoadMapData; unit: number; onPick: (unit: number) => void; locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    const on = box?.querySelector<HTMLElement>(".upk-i.on");
    if (box && on) box.scrollTop = on.offsetTop - box.clientHeight / 2 + on.offsetHeight / 2;
  }, []);
  return (
    <div className="upk" role="region" aria-label={t(locale, "map.unitList")} ref={ref}>
      <ul>
        {map.milestones.map((ms, mi) => {
          const from = mi ? map.milestones[mi - 1].unit + 1 : 1;
          return (
            <li key={ms.m}>
              <ul>
                <li className="upk-g">
                  <span>{fill(t(locale, "map.unitGroup"), { m: ms.m, b: ms.band.toFixed(1) })}</span>
                  <small>{fill(t(locale, "map.unitRange"), { a: from, b: ms.unit })}</small>
                </li>
                {map.units
                  .filter((u) => u.unit >= from && u.unit <= ms.unit)
                  .map((u) => (
                    <li key={u.unit}>
                      <button type="button" className={cn("upk-i", `st-${u.state === "skipped" ? "past" : u.state}`, u.unit === unit && "on")} onClick={() => onPick(u.unit)} data-unit={u.unit}>
                        <span className={cn("upk-d", tierClass(u.tier), u.mastered && "mst")}>
                          {u.mastered ? <Award className="size-3.5" aria-hidden /> : u.state === "past" ? <Check className="size-3.5" aria-hidden /> : u.state === "skipped" ? <SkipForward className="size-3.5" aria-hidden /> : u.state === "current" ? <Star className="size-3.5" aria-hidden /> : <Lock className="size-3.5" aria-hidden />}
                        </span>
                        <span className="upk-t">
                          <b>{fill(t(locale, "map.unitRow"), { n: u.unit, topic: topicName(locale, u) })}</b>
                          <small>
                            {tierLabel(locale, u.tier)}
                            {locale === "vi" && ` · ${u.focusVi}`}
                            {u.state === "current" && ` · ${t(locale, "map.unitNow")}`}
                            {u.state === "skipped" && ` · ${t(locale, "map.unitSkippedShort")}`}
                          </small>
                        </span>
                        <span className="upk-n">
                          {u.done}/{u.total}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
