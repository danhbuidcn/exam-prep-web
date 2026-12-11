"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { ROAD_JUST_KEY, ROAD_MILESTONE_KEY, focusList, stepName, type RoadJust, type RoadMilestoneJust } from "@/entities/learning-road";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";

function readOnce<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    sessionStorage.removeItem(key);
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function milestoneToast(locale: Locale, graded: RoadMilestoneJust) {
  if (graded.passed) {
    const body = graded.nextUnit
      ? fill(t(locale, "road.msPassBody"), { n: graded.m + 1, u: graded.nextUnit })
      : t(locale, "road.msPassEnd");
    toast(fill(t(locale, "road.msPassCard"), { m: graded.m, b: graded.band.toFixed(1) }), { description: body });
  } else {
    toast(t(locale, "road.msFailCard"), {
      description: fill(t(locale, "road.msFailBody"), { list: focusList(locale, graded.focus), m: graded.m }),
    });
  }
}

function stepToast(locale: Locale, info: RoadJust) {
  const name = stepName(locale, info.step);
  if (info.stepComplete) {
    const opened = info.opened
      ? fill(t(locale, "road.toastOpened"), { step: stepName(locale, info.opened) })
      : t(locale, "road.toastUnitDone");
    toast(fill(t(locale, "road.toastStepDone"), { step: name }), { description: opened });
  } else if (info.firstToday) {
    toast(t(locale, "road.toastGoal"), {
      description: fill(t(locale, "road.toastGoalBody"), { n: info.streak, k: info.stepTotal - info.stepDone, step: name }),
    });
  } else {
    toast(fill(t(locale, "road.toastItem"), { item: info.itemTitle }), {
      description: fill(t(locale, "road.toastItemBody"), { step: name, x: info.stepDone, y: info.stepTotal }),
    });
  }
}

export function useRoadJust(locale: Locale) {
  useEffect(() => {
    const graded = readOnce<RoadMilestoneJust>(ROAD_MILESTONE_KEY);
    if (graded) milestoneToast(locale, graded);
    const info = readOnce<RoadJust>(ROAD_JUST_KEY);
    if (info) stepToast(locale, info);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
