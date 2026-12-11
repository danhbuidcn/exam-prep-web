"use client";

import type { SkillCode } from "@exam-prep/core";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { Check, X } from "lucide-react";

const SKILLS: SkillCode[] = ["l", "r", "w", "s"];

export type Shown = {
  overall: number;
  target: number;
  bands: Record<SkillCode, number>;
  words: number;
  wordsNeeded: number;
  lowSkills: SkillCode[];
  wordsMissing: number;
};

export const formatNumber = (locale: Locale) => (n: number) => n.toLocaleString(locale === "vi" ? "vi-VN" : "en-GB");

export function conditionsMet(shown: Shown) {
  const overallOk = shown.overall >= shown.target;
  const skillsOk = shown.lowSkills.length === 0;
  const wordsOk = shown.wordsMissing === 0;
  return { overallOk, skillsOk, wordsOk, met: [overallOk, skillsOk, wordsOk].filter(Boolean).length };
}

export function MilestoneConditions({ shown, estimated, locale }: { shown: Shown; estimated: boolean; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const number = formatNumber(locale);
  const floor = shown.target - 0.5;
  const { overallOk, skillsOk, wordsOk, met } = conditionsMet(shown);
  return (
    <section className="rcard" aria-labelledby="ms-conds">
      <div className="rch sp">
        <h2 id="ms-conds">{tr("milestone.conds")}</h2>
        <span className={cn("chip", met === 3 ? "ok" : "warn")}>{fill(tr("milestone.condsMet"), { n: met })}</span>
      </div>
      <ol className="tr-cl" data-testid="milestone-conditions">
        <Condition
          ok={overallOk}
          title={fill(tr("road.msCond.overall"), { b: shown.target.toFixed(1) })}
          you={fill(tr("milestone.you"), { v: shown.overall.toFixed(1) })}
          locale={locale}
        />
        <Condition
          ok={skillsOk}
          title={fill(tr("road.msCond.skills"), { b: floor.toFixed(1) })}
          you={
            skillsOk
              ? tr("milestone.allSkills")
              : fill(tr("milestone.lowSkills"), {
                  list: shown.lowSkills.map((s) => `${tr(`skill.${s}`)} ${shown.bands[s].toFixed(1)}`).join(", "),
                  b: floor.toFixed(1),
                })
          }
          locale={locale}
        >
          <ul className="tr-sk">
            {SKILLS.map((s) => (
              <li key={s} className={cn(`k-${s}`, shown.bands[s] < floor && "low")}>
                <span>{tr(`skill.${s}`)}</span>
                <b>{shown.bands[s].toFixed(1)}</b>
              </li>
            ))}
          </ul>
        </Condition>
        <Condition
          ok={wordsOk}
          title={fill(tr("milestone.condWords"), { n: number(shown.wordsNeeded) })}
          you={
            fill(tr("milestone.wordsYou"), { x: number(shown.words), n: number(shown.wordsNeeded) }) +
            (wordsOk ? "" : fill(tr("milestone.wordsShort"), { n: number(shown.wordsMissing) }))
          }
          locale={locale}
        >
          <span className={cn("rbar tr-wb", !wordsOk && "low")}>
            <i style={{ width: `${Math.max(3, Math.min(100, Math.round((shown.words / shown.wordsNeeded) * 100)))}%` }} />
          </span>
          <small className="tr-note">{tr("milestone.wordsNote")}</small>
        </Condition>
      </ol>
      {estimated && <p className="tr-note">{tr("milestone.estimated")}</p>}
    </section>
  );
}

function Condition({
  ok,
  title,
  you,
  locale,
  children,
}: {
  ok: boolean;
  title: string;
  you: string;
  locale: Locale;
  children?: React.ReactNode;
}) {
  return (
    <li className={cn("tr-c", ok ? "ok" : "no")}>
      <span className="tr-ci" aria-hidden>
        {ok ? <Check className="size-[18px]" /> : <X className="size-[18px]" />}
      </span>
      <div className="tr-ct">
        <b>{title}</b>
        <small>{you}</small>
        {children}
      </div>
      <span className={cn("chip", ok ? "ok" : "warn")}>{t(locale, ok ? "milestone.ok" : "milestone.miss")}</span>
    </li>
  );
}
