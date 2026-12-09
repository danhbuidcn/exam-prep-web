"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Lock, Repeat, Star, Target, Trophy, X } from "lucide-react";
import type { MilestoneView, SkillCode } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { runMilestoneCheckAction } from "@/components/road/actions";
import { focusList, tierName, type TierCode } from "@/components/road/helpers";
import { ROAD_HREF, ROAD_MILESTONE_KEY } from "@/components/road/road-node";
import type { RoadMilestoneJust } from "@/components/road/road-view";

const SKILLS: SkillCode[] = ["l", "r", "w", "s"];
const SETTINGS_HREF = "/settings";

type Shown = {
  overall: number;
  target: number;
  bands: Record<SkillCode, number>;
  words: number;
  wordsNeeded: number;
  lowSkills: SkillCode[];
  wordsMissing: number;
};

export function MilestoneScreen({ view, locale }: { view: MilestoneView; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const number = (n: number) => n.toLocaleString(locale === "vi" ? "vi-VN" : "en-GB");

  const graded = view.last && view.state !== "ready" ? view.last : null;
  const shown: Shown = graded ?? { ...view.live, wordsMissing: view.live.wordsMissing };
  const floor = shown.target - 0.5;
  const overallOk = shown.overall >= shown.target;
  const skillsOk = shown.lowSkills.length === 0;
  const wordsOk = shown.wordsMissing === 0;
  const met = [overallOk, skillsOk, wordsOk].filter(Boolean).length;
  const pass = graded?.passed ?? view.state === "passed";

  const grade = () => {
    setFailed(false);
    startTransition(async () => {
      const res = await runMilestoneCheckAction(view.m);
      if (!res.ok) {
        setFailed(true);
        toast.error(tr("ms.gradeFailed"));
        return;
      }
      const last = res.view.last!;
      const note: RoadMilestoneJust = { m: view.m, passed: last.passed, focus: last.focus, nextUnit: view.nextUnit };
      try {
        sessionStorage.setItem(ROAD_MILESTONE_KEY, JSON.stringify(note));
      } catch {}
      router.refresh();
    });
  };

  const title = graded
    ? fill(tr(pass ? "ms.titlePass" : "ms.titleFail"), { m: view.m })
    : view.state === "passed"
      ? fill(tr("ms.titlePass"), { m: view.m })
      : fill(tr("ms.titleCheck"), { m: view.m });
  const attempt = graded ? graded.attempt : view.attempt;

  return (
    <div className="road tr-ms" style={{ margin: 0 }} data-testid="milestone">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Link href={ROAD_HREF} className="rback">
          <ChevronLeft className="size-[18px]" aria-hidden />
          {tr("road.exit")}
        </Link>

        <section
          className={cn("rcard tr-hero", graded || view.state === "passed" ? (pass ? "ok" : "miss") : "wait")}
          data-testid="milestone-hero"
        >
          <span className="tr-hic">{pass ? <Trophy className="size-10" aria-hidden /> : <Target className="size-10" aria-hidden />}</span>
          <h1>{title}</h1>
          <p className="rmut">
            {tr("ms.sub")}
            {attempt > 1 && ` · ${fill(tr("ms.subAttempt"), { n: attempt })}`}
          </p>
          <div className="tr-band">
            <span>{tr("ms.band")}</span>
            <b>{shown.overall.toFixed(1)}</b>
            <small>{fill(tr("ms.target"), { b: shown.target.toFixed(1) })}</small>
          </div>
        </section>

        <div className="tr-grid">
          <section className="rcard" aria-labelledby="ms-conds">
            <div className="rch sp">
              <h2 id="ms-conds">{tr("ms.conds")}</h2>
              <span className={cn("chip", met === 3 ? "ok" : "warn")}>{fill(tr("ms.condsMet"), { n: met })}</span>
            </div>
            <ol className="tr-cl" data-testid="milestone-conditions">
              <Condition
                ok={overallOk}
                title={fill(tr("road.msCond.overall"), { b: shown.target.toFixed(1) })}
                you={fill(tr("ms.you"), { v: shown.overall.toFixed(1) })}
                locale={locale}
              />
              <Condition
                ok={skillsOk}
                title={fill(tr("road.msCond.skills"), { b: floor.toFixed(1) })}
                you={
                  skillsOk
                    ? tr("ms.allSkills")
                    : fill(tr("ms.lowSkills"), {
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
                title={fill(tr("ms.condWords"), { n: number(shown.wordsNeeded) })}
                you={
                  fill(tr("ms.wordsYou"), { x: number(shown.words), n: number(shown.wordsNeeded) }) +
                  (wordsOk ? "" : fill(tr("ms.wordsShort"), { n: number(shown.wordsMissing) }))
                }
                locale={locale}
              >
                <span className={cn("rbar tr-wb", !wordsOk && "low")}>
                  <i style={{ width: `${Math.max(3, Math.min(100, Math.round((shown.words / shown.wordsNeeded) * 100)))}%` }} />
                </span>
                <small className="tr-note">{tr("ms.wordsNote")}</small>
              </Condition>
            </ol>
            {!graded && view.live.estimated && <p className="tr-note">{tr("ms.estimated")}</p>}
          </section>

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
                  {view.retry && view.retry.stepsDone > 0 && (
                    <p className="tr-note">{fill(tr("ms.lockedRetry"), { x: view.retry.stepsDone })}</p>
                  )}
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
        </div>
      </div>
    </div>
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
      <span className={cn("chip", ok ? "ok" : "warn")}>{t(locale, ok ? "ms.ok" : "ms.miss")}</span>
    </li>
  );
}
