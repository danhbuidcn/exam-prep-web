export type Milestone = {
  index: number;
  target: number;
  startWeek: number;
  endWeek: number;
  extendedBy: number;
};

const DEFAULT_ENDS = [17, 39, 52, 65];
const DEFAULT_TARGETS = [5.0, 6.0, 6.5, 7.0];
const SHARES = [4, 5, 3, 3];
export const MIN_WEEKS = 4;
export const EXTENSION_WEEKS = 4;

export type MilestoneInput = {
  targetOverall: number;
  weeksToExam: number | null;
  extensions: number[];
};

export function milestonesFor({ targetOverall, weeksToExam, extensions }: MilestoneInput): Milestone[] {
  let ends = DEFAULT_ENDS;
  if (weeksToExam != null) {
    const total = Math.max(MIN_WEEKS, weeksToExam);
    let cumulative = 0;
    ends = SHARES.map((share) => {
      cumulative += share;
      return Math.max(1, Math.round((total * cumulative) / 15));
    });
    for (let i = 1; i < ends.length; i++) ends[i] = Math.max(ends[i], ends[i - 1] + 1);
  }
  const targets = DEFAULT_TARGETS.map((band, i) => (i === 3 ? targetOverall : Math.min(band, targetOverall)));

  let shift = 0;
  const raw = ends.map((end, i) => {
    const extendedBy = extensions[i] ?? 0;
    shift += extendedBy;
    return { target: targets[i], end: end + shift, extendedBy };
  });

  const merged: { target: number; end: number; extendedBy: number }[] = [];
  for (const m of raw) {
    const last = merged[merged.length - 1];
    if (last && last.target === m.target) {
      last.end = m.end;
      last.extendedBy += m.extendedBy;
    } else merged.push({ ...m });
  }
  return merged.map((m, i) => ({
    index: i + 1,
    target: m.target,
    startWeek: i === 0 ? 1 : merged[i - 1].end + 1,
    endWeek: m.end,
    extendedBy: m.extendedBy,
  }));
}

export function milestoneOfWeek(milestones: Milestone[], week: number): Milestone {
  return milestones.find((m) => week <= m.endWeek) ?? milestones[milestones.length - 1];
}

export function defaultSlotOf(milestones: Milestone[], merged: Milestone, targetOverall: number): number {
  const targets = DEFAULT_TARGETS.map((band, i) => (i === 3 ? targetOverall : Math.min(band, targetOverall)));
  return targets.lastIndexOf(merged.target);
}

export const totalWeeks = (milestones: Milestone[]) => milestones[milestones.length - 1].endWeek;
