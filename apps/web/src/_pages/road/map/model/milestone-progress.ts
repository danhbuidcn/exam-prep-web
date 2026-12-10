import type { RoadMapData } from "@exam-prep/core";

export function milestoneProgress(map: RoadMapData) {
  const current = map.milestones.find((m) => m.unit >= map.currentUnit) ?? map.milestones[map.milestones.length - 1];
  const from = current.m === 1 ? 1 : map.milestones[current.m - 2].day + 1;
  const pct = Math.max(0, Math.min(100, Math.round(((Math.min(map.current, map.total) - from) / (current.day - from + 1)) * 100)));
  return { milestone: current, pct };
}

export type MilestoneProgress = ReturnType<typeof milestoneProgress>;
