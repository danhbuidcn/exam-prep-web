import { type PredictedBands, type SkillCode, type Tier } from "../../plan/band";
import { type PlanProfile } from "../../plan/data";
import type { PlanKind } from "../../plan/week-template";
import { type StepType } from "../curriculum";
import { type RetryFocus } from "../milestone";
import { type RoadOptions, type StepState, type UnitState } from "../progress";
import { check } from "../../db/check";
import { header } from "./view";

export type RoadItem = {
  id: string;
  kind: PlanKind | "diagnostic";
  skill: SkillCode | null;
  title: string | null;
  minutes: number;
  questionType: string | null;
  done: boolean;
  /** Where "Bắt đầu" goes; null while the step is locked. */
  href: string | null;
};
/** What names a step: "Bước N", "Ôn tập", "Kiểm tra chặng", "Kiểm tra mốc m", "Ôn luyện · Bước i", "Kiểm tra lại mốc m". */
export type StepRef = { no: number; index: number; type: StepType; retryOf: number | null; milestone: number | null };
export type RoadStep = StepRef & {
  state: StepState;
  /** Trophy whose check was not passed: taken again at the end of the retry unit. */
  redo: boolean;
  done: number;
  total: number;
  minutes: number;
  items: RoadItem[];
};
export type RoadUnit = {
  /** `12`, or `m1r1` for retry unit 1 of milestone 1 (Chặng Ôn luyện). */
  key: string;
  /** Unit number ("Chặng N"); a retry unit has the number of the milestone's last unit. */
  index: number;
  tier: Tier;
  topic: string;
  state: UnitState;
  stepsDone: number;
  /** Focus of the unit: grammar slug (foundation, `road.grammar.<slug>`), main question type (format, `road.qtype.<slug>`). */
  grammar: string | null;
  questionType: { skill: "reading" | "listening"; slug: string } | null;
  /** Retry unit inserted after a failed milestone check: what it works on. */
  retry: { m: number; r: number; focus: RetryFocus } | null;
};
/** `band`: the milestone's band capped by the learner's target; `words`: learned words it asks for. */
export type RoadMilestone = { m: number; band: number; words: number; unit: number; current: boolean; passed: boolean };
export type RoadHeader = {
  band: number;
  estimated: boolean;
  target: number;
  milestone: number;
  milestoneBand: number;
  /** In a retry unit of the current milestone ("Mốc m · Ôn luyện"). */
  retrying: boolean;
  unit: number;
  units: number;
  /** Share (0–100) of the whole road finished, by steps. */
  progress: number;
  streak: number;
  /** Items finished today (local day). 0 → today's goal not met yet. */
  todayDone: number;
  /** Today and the 6 days before it, oldest first: did the learner finish an item that day. */
  last7: boolean[];
  /** Weekday of today, 0 = Monday … 6 = Sunday (labels of `last7`). */
  weekday: number;
  bands: Record<SkillCode, number>;
  targets: Record<SkillCode, number>;
  /** Words learned (FSRS Review cards), the third milestone condition. */
  words: number;
  name: string | null;
};
export type RoadView = {
  header: RoadHeader;
  units: RoadUnit[];
  current: { key: string; index: number; steps: RoadStep[] };
  milestones: RoadMilestone[];
  /** The placement check is offered in the first step (no result yet, not skipped). */
  diagnostic: boolean;
};

export type Loaded = {
  profile: PlanProfile;
  bands: PredictedBands;
  today: string;
  options: RoadOptions;
  /** When each finished item was done. */
  doneAt: Map<string, string>;
  /** Local days with at least one finished item. */
  doneDays: Set<string>;
  todayDone: number;
  placement: boolean;
};

export type CheckRow = {
  milestone: number;
  attempt: number;
  passed: boolean;
  target: number;
  overall: number;
  bands: Record<SkillCode, number>;
  words: number;
  words_needed: number;
  low_skills: SkillCode[];
  focus_skills: SkillCode[];
  words_missing: number;
  created_at: string;
};
