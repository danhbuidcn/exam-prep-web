"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronLeft, Target, Trophy } from "lucide-react";
import type { MilestoneView } from "@exam-prep/core";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { runMilestoneCheckAction } from "@/entities/learning-road";
import { ROAD_HREF, ROAD_MILESTONE_KEY } from "@/entities/learning-road";
import type { RoadMilestoneJust } from "@/entities/learning-road";
import { MilestoneActions } from "./milestone-actions";
import { MilestoneConditions, type Shown } from "./milestone-conditions";

export function MilestoneScreen({ view, locale }: { view: MilestoneView; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  const graded = view.last && view.state !== "ready" ? view.last : null;
  const shown: Shown = graded ?? { ...view.live, wordsMissing: view.live.wordsMissing };
  const pass = graded?.passed ?? view.state === "passed";

  const grade = () => {
    setFailed(false);
    startTransition(async () => {
      const res = await runMilestoneCheckAction(view.m);
      if (!res.ok) {
        setFailed(true);
        toast.error(tr("milestone.gradeFailed"));
        return;
      }
      const last = res.view.last!;
      const note: RoadMilestoneJust = { m: view.m, passed: last.passed, band: last.target, focus: last.focus, nextUnit: view.nextUnit };
      try {
        sessionStorage.setItem(ROAD_MILESTONE_KEY, JSON.stringify(note));
      } catch {}
      router.refresh();
    });
  };

  const title = graded
    ? fill(tr(pass ? "milestone.titlePass" : "milestone.titleFail"), { m: view.m })
    : view.state === "passed"
      ? fill(tr("milestone.titlePass"), { m: view.m })
      : fill(tr("milestone.titleCheck"), { m: view.m });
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
            {tr("milestone.sub")}
            {attempt > 1 && ` · ${fill(tr("milestone.subAttempt"), { n: attempt })}`}
          </p>
          <div className="tr-band">
            <span>{tr("milestone.band")}</span>
            <b>{shown.overall.toFixed(1)}</b>
            <small>{fill(tr("milestone.target"), { b: shown.target.toFixed(1) })}</small>
          </div>
        </section>

        <div className="tr-grid">
          <MilestoneConditions shown={shown} estimated={!graded && view.live.estimated} locale={locale} />

          <MilestoneActions view={view} graded={graded} pending={pending} failed={failed} grade={grade} locale={locale} />
        </div>
      </div>
    </div>
  );
}
