// F6: the 4 milestones of the 15-month route (65 weeks), or of the weeks left until the exam date.

export type Milestone = {
  /** 1-based, after merging milestones that share a band. */
  index: number;
  target: number;
  startWeek: number;
  endWeek: number;
  /** Weeks added because the check was missed or not passed. */
  extendedBy: number;
};

/** Default route for target 7.0: last week of each milestone and its band. */
const DEFAULT_ENDS = [17, 39, 52, 65];
const DEFAULT_TARGETS = [5.0, 6.0, 6.5, 7.0];
const SHARES = [4, 5, 3, 3];
export const MIN_WEEKS = 4;
export const EXTENSION_WEEKS = 4;

export type MilestoneInput = {
  targetOverall: number;
  /** Weeks from week 1 to the exam (inclusive), or null without an exam date. */
  weeksToExam: number | null;
  /** Weeks added to each of the 4 default milestones. */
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
    // Very short routes: keep each milestone at least one week long.
    for (let i = 1; i < ends.length; i++) ends[i] = Math.max(ends[i], ends[i - 1] + 1);
  }
  const targets = DEFAULT_TARGETS.map((band, i) => (i === 3 ? targetOverall : Math.min(band, targetOverall)));

  // Extensions push this milestone and every later one.
  let shift = 0;
  const raw = ends.map((end, i) => {
    const extendedBy = extensions[i] ?? 0;
    shift += extendedBy;
    return { target: targets[i], end: end + shift, extendedBy };
  });

  // Milestones with the same band merge into the later one.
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

/** The milestone that week `week` belongs to (the last one after the route ends). */
export function milestoneOfWeek(milestones: Milestone[], week: number): Milestone {
  return milestones.find((m) => week <= m.endWeek) ?? milestones[milestones.length - 1];
}

/** Which of the 4 default milestones a merged milestone ends with (for writing `milestone_ext`). */
export function defaultSlotOf(milestones: Milestone[], merged: Milestone, targetOverall: number): number {
  const targets = DEFAULT_TARGETS.map((band, i) => (i === 3 ? targetOverall : Math.min(band, targetOverall)));
  return targets.lastIndexOf(merged.target);
}

export const totalWeeks = (milestones: Milestone[]) => milestones[milestones.length - 1].endWeek;
