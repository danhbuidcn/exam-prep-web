import { type PredictedBands, type SkillCode, type Tier } from "../../study-plan";
import { type PlanProfile } from "../../study-plan";
import type { PlanKind } from "../../study-plan";
import { type StepType } from "../domain/curriculum/index";
import { type RetryFocus } from "../domain/milestone";
import { type RoadOptions, type StepState, type UnitState } from "../domain/progress";

export type RoadItem = {
  id: string;
  kind: PlanKind | "diagnostic";
  skill: SkillCode | null;
  title: string | null;
  minutes: number;
  questionType: string | null;
  done: boolean;
  href: string | null;
};
export type StepRef = { no: number; index: number; type: StepType; retryOf: number | null; milestone: number | null };
export type RoadStep = StepRef & {
  state: StepState;
  redo: boolean;
  done: number;
  total: number;
  minutes: number;
  items: RoadItem[];
};
export type RoadUnit = {
  key: string;
  index: number;
  tier: Tier;
  topic: string;
  state: UnitState;
  stepsDone: number;
  grammar: string | null;
  questionType: { skill: "reading" | "listening"; slug: string } | null;
  retry: { m: number; r: number; focus: RetryFocus } | null;
};
export type RoadMilestone = { m: number; band: number; words: number; unit: number; current: boolean; passed: boolean };
export type RoadHeader = {
  band: number;
  estimated: boolean;
  target: number;
  milestone: number;
  milestoneBand: number;
  retrying: boolean;
  unit: number;
  units: number;
  progress: number;
  streak: number;
  todayDone: number;
  last7: boolean[];
  weekday: number;
  bands: Record<SkillCode, number>;
  targets: Record<SkillCode, number>;
  words: number;
  name: string | null;
};
export type RoadView = {
  header: RoadHeader;
  units: RoadUnit[];
  current: { key: string; index: number; steps: RoadStep[] };
  milestones: RoadMilestone[];
  diagnostic: boolean;
};

export type Loaded = {
  profile: PlanProfile;
  bands: PredictedBands;
  today: string;
  options: RoadOptions;
  doneAt: Map<string, string>;
  doneDays: Set<string>;
  todayDone: number;
  placement: boolean;
};
