import { AppError } from "@exam-prep/shared";
import { addDays, weekdayOf } from "../../study-plan";
import type { RoadPorts } from "./road-ports";
import {
  DIAGNOSTIC_KEY,
  MILESTONE_UNITS,
  STEPS_PER_UNIT,
  UNITS,
  UNIT_TOPICS,
  grammarOfUnit,
  milestoneOfUnit,
  questionTypeOfUnit,
  tierOfUnit,
} from "../domain/curriculum/index";
import { resolveRoadTargets, withRoad } from "./road-targets";
import { MILESTONE_WORDS, milestoneTarget } from "../domain/milestone";
import { roadProgress, streakOf, unitState, type RoadProgress, type SegmentState } from "../domain/progress";
import { loadRoad, milestoneHref, minutesOf, stepRef } from "./load-road";
import { Loaded, RoadHeader, RoadItem, RoadStep, RoadUnit, RoadView } from "./road-types";

export async function stepViews(ports: RoadPorts, loaded: Loaded, segment: SegmentState): Promise<RoadStep[]> {
  const { options, bands, today, profile } = loaded;
  const open = segment.steps.filter((s) => s.state !== "locked");
  const requests = open.flatMap((s) =>
    s.step.items
      .filter((i) => i.kind !== "milestone_check")
      .map((i) => ({ key: i.key, kind: i.kind, skill: i.skill, minutes: i.minutes, unit: s.step.unit, questionType: i.questionType })),
  );
  const targets = requests.length
    ? await resolveRoadTargets(ports, requests, {
        today,
        module: profile.module,
        bands: { r: bands.r.band, l: bands.l.band, w: bands.w.band, s: bands.s.band },
      })
    : new Map();
  const past = segment.segment.unit < options.startUnit;
  return segment.steps.map((s) => {
    const locked = s.state === "locked";
    const items: RoadItem[] = s.keys.map((key) => {
      if (key === DIAGNOSTIC_KEY) {
        return {
          id: key,
          kind: "diagnostic",
          skill: null,
          title: null,
          minutes: 10,
          questionType: null,
          done: options.done.has(key),
          href: locked ? null : withRoad("/ielts/diagnostic", key),
        };
      }
      const def = s.step.items.find((i) => i.key === key)!;
      const done = past || options.done.has(key);
      if (def.kind === "milestone_check") {
        const m = s.step.milestone ?? s.step.retryOf!;
        return {
          id: key,
          kind: def.kind,
          skill: null,
          title: null,
          minutes: def.minutes,
          questionType: null,
          done,
          href: locked ? null : milestoneHref(m),
        };
      }
      const target = targets.get(key);
      return {
        id: key,
        kind: def.kind,
        skill: def.skill,
        title: target?.title ?? null,
        minutes: def.minutes,
        questionType: target?.questionType ?? def.questionType,
        done,
        href: locked || !target ? null : withRoad(target.href, key),
      };
    });
    return {
      ...stepRef(s.step),
      state: s.state,
      redo: s.redo,
      done: s.doneCount,
      total: s.total,
      minutes: minutesOf(s.step) + (s.keys.includes(DIAGNOSTIC_KEY) ? 10 : 0),
      items,
    };
  });
}

export const stepsDoneOf = (segment: SegmentState) => segment.steps.slice(0, STEPS_PER_UNIT).filter((s) => s.state === "done").length;

export function header(loaded: Loaded, progress: RoadProgress, words: number): RoadHeader {
  const { profile, bands, today, doneDays } = loaded;
  const current = progress.segments[progress.currentSegment];
  const unit = current.segment.unit;
  const milestone = milestoneOfUnit(unit);
  const stepsDone = (unit - 1) * STEPS_PER_UNIT + (current.segment.retry ? STEPS_PER_UNIT : stepsDoneOf(current));
  return {
    band: bands.overall,
    estimated: bands.estimated,
    target: profile.targetOverall,
    milestone,
    milestoneBand: milestoneTarget(milestone, profile.targetOverall),
    retrying: current.segment.retry != null,
    unit,
    units: UNITS,
    progress: Math.min(100, Math.round((stepsDone / (UNITS * STEPS_PER_UNIT)) * 100)),
    streak: streakOf(doneDays, today),
    todayDone: loaded.todayDone,
    last7: Array.from({ length: 7 }, (_, i) => doneDays.has(addDays(today, i - 6))),
    weekday: weekdayOf(today),
    bands: { r: bands.r.band, l: bands.l.band, w: bands.w.band, s: bands.s.band },
    targets: profile.targets,
    words,
    name: profile.name,
  };
}

export async function readRoad(ports: RoadPorts): Promise<RoadView> {
  const loaded = await loadRoad(ports);
  const progress = roadProgress(loaded.options);
  const current = progress.segments[progress.currentSegment];
  const words = await ports.road.learnedWords();
  const units: RoadUnit[] = progress.segments.map((s, position) => {
    const index = s.segment.unit;
    const main = s.segment.retry ? null : questionTypeOfUnit(index);
    return {
      key: s.segment.key,
      index,
      tier: tierOfUnit(index),
      topic: UNIT_TOPICS[index - 1],
      state: unitState(position, progress.currentSegment),
      stepsDone: stepsDoneOf(s),
      grammar: s.segment.retry ? null : (grammarOfUnit(index)?.slug ?? null),
      questionType: main ? { skill: main.skill, slug: main.slug } : null,
      retry: s.segment.retry,
    };
  });
  const milestone = milestoneOfUnit(current.segment.unit);
  return {
    header: header(loaded, progress, words),
    units,
    current: { key: current.segment.key, index: current.segment.unit, steps: await stepViews(ports, loaded, current) },
    milestones: MILESTONE_UNITS.map((unit, i) => ({
      m: i + 1,
      band: milestoneTarget(i + 1, loaded.profile.targetOverall),
      words: MILESTONE_WORDS[i],
      unit,
      current: i + 1 === milestone,
      passed: unit < loaded.options.startUnit || Boolean(loaded.options.milestones?.[i]?.passed),
    })),
    diagnostic: loaded.options.showDiagnostic,
  };
}

export async function readRoadUnit(ports: RoadPorts, key: string): Promise<{ key: string; index: number; steps: RoadStep[] }> {
  const loaded = await loadRoad(ports);
  const segment = roadProgress(loaded.options).segments.find((s) => s.segment.key === key);
  if (!segment) throw new AppError("unit_not_found");
  return { key, index: segment.segment.unit, steps: await stepViews(ports, loaded, segment) };
}
