import type { RetryFocus, StepRef } from "@exam-prep/core";

export type RoadJust = {
  step: StepRef;
  stepComplete: boolean;
  opened: StepRef | null;
  firstToday: boolean;
  streak: number;
  stepDone: number;
  stepTotal: number;
  itemTitle: string;
};
export type RoadMilestoneJust = { m: number; passed: boolean; band: number; focus: RetryFocus; nextUnit: number | null };
