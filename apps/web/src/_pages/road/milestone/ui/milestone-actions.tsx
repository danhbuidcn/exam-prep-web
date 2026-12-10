"use client";

import Link from "next/link";
import { CalendarDays, Check, ChevronRight, Clock, Lock, Repeat, Star, Target, Trophy } from "lucide-react";
import type { MilestoneView } from "@exam-prep/core";
import { focusList, ROAD_HREF, tierName, type TierCode } from "@/entities/learning-road";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { formatNumber } from "./milestone-conditions";

const SETTINGS_HREF = "/settings";

export function MilestoneActions({
  view,
  graded,
  pending,
  failed,
  grade,
  locale,
}: {
  view: MilestoneView;
  graded: MilestoneView["last"];
  pending: boolean;
  failed: boolean;
  grade: () => void;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const number = formatNumber(locale);
  return (
    <div className="flex flex-col gap-4">
      {view.state === "ready" && (
        <section className="rcard tr-next" data-testid="milestone-action">
          <div className="rch">
            <span className="rsh-ic k-a">
              {view.examDone ? <Check className="size-[22px]" aria-hidden /> : <Clock className="size-[22px]" aria-hidden />}
            </span>
            <h2>{tr(view.examDone ? "ms.gradeTitle" : "ms.examTitle")}</h2>
          </div>
          <p className="rmut">{tr(view.examDone ? "ms.gradeBody" : "ms.examBody")}</p>
          <div className="tr-btns">
            {view.examDone ? (
              <button type="button" className="btn pri" disabled={pending} onClick={grade} data-testid="milestone-grade">
                <Trophy className="size-4" aria-hidden />
                {failed ? tr("ms.gradeFailed") : tr("ms.gradeBtn")}
              </button>
            ) : (
              <Link href={view.examHref} className="btn pri" data-testid="milestone-exam">
                {tr("ms.examBtn")}
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
        </section>
      )}

      {view.state === "locked" && !graded && (
        <section className="rcard" data-testid="milestone-locked">
          <div className="rch">
            <span className="rsh-ic k-a">
              <Lock className="size-[22px]" aria-hidden />
            </span>
            <h2>{tr("ms.lockedTitle")}</h2>
          </div>
          <p className="rmut">{fill(tr("ms.lockedBody"), { m: view.m, u: view.unit })}</p>
        </section>
      )}

      {view.state === "passed" && (
        <section className="rcard tr-next" data-testid="milestone-next">
          {view.next ? (
            <>
              <div className="rch">
                <span className="rsh-ic k-r">
                  <Star className="size-[22px]" aria-hidden />
                </span>
                <div>
                  <small className="rcap">{tr("ms.opened")}</small>
                  <h2>{fill(tr("ms.nextTitle"), { m: view.next.m, b: view.next.band.toFixed(1) })}</h2>
                </div>
              </div>
              <p className="rmut">
                {fill(tr("ms.nextLine"), {
                  a: view.next.firstUnit,
                  b: view.next.lastUnit,
                  tier: tierName(locale, view.next.tier as TierCode),
                })}
              </p>
              <div className="tr-btns">
                <Link href={ROAD_HREF} className="btn pri">
                  {fill(tr("ms.goUnit"), { n: view.next.firstUnit })}
                  <ChevronRight className="size-4" aria-hidden />
                </Link>
              </div>
            </>
          ) : (
            <div className="rch">
              <span className="rsh-ic k-a">
                <Trophy className="size-[22px]" aria-hidden />
              </span>
              <h2>{tr("ms.finalTitle")}</h2>
            </div>
          )}
        </section>
      )}

      {graded && !graded.passed && view.state !== "passed" && (
        <>
          {graded.attempt >= 2 && (
            <section className="rcard tr-sug" data-testid="milestone-suggest">
              <h2>{fill(tr("ms.sugTitle"), { n: graded.attempt })}</h2>
              <p className="rmut">{tr("ms.sugBody")}</p>
              <div className="tr-opts">
                <Link href={SETTINGS_HREF} className="btn out">
                  <Clock className="size-4" aria-hidden />
                  {tr("ms.sugMinutes")}
                </Link>
                <Link href={SETTINGS_HREF} className="btn out">
                  <Target className="size-4" aria-hidden />
                  {tr("ms.sugTarget")}
                </Link>
                <Link href={SETTINGS_HREF} className="btn out">
                  <CalendarDays className="size-4" aria-hidden />
                  {tr("ms.sugDate")}
                </Link>
              </div>
            </section>
          )}
          <section className="rcard tr-rev" data-testid="milestone-retry">
            <div className="rch">
              <span className="rsh-ic k-a">
                <Repeat className="size-[22px]" aria-hidden />
              </span>
              <div>
                <small className="rcap">{fill(tr("ms.inserted"), { u: view.unit })}</small>
                <h2>{tr("ms.retryTitle")}</h2>
              </div>
            </div>
            <p>{tr("ms.retryLead")}</p>
            <ul className="tr-ul">
              {graded.focus.skills.length > 0 && (
                <li>{fill(tr("ms.focusSkills"), { list: focusList(locale, { skills: graded.focus.skills, words: false }) })}</li>
              )}
              {graded.focus.words && <li>{fill(tr("ms.focusWords"), { n: number(graded.wordsMissing) })}</li>}
              <li>{fill(tr("ms.focusCheck"), { m: view.m })}</li>
            </ul>
            {view.retry && view.retry.stepsDone > 0 && <p className="tr-note">{fill(tr("ms.lockedRetry"), { x: view.retry.stepsDone })}</p>}
            <div className="tr-btns">
              <Link href={ROAD_HREF} className="btn pri">
                {tr(view.retry && view.retry.stepsDone > 0 ? "ms.continueRetry" : "ms.startRetry")}
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
