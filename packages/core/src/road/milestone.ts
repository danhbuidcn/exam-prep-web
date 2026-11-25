// F11 Kiểm tra mốc: the trophy step, the 3 conditions, and the retry unit ("Chặng Ôn luyện") a failed check inserts.
// Pure functions, no database.
import { SKILL_CODES, type SkillCode } from "../plan/band";
import { MILESTONE_BANDS, MILESTONE_UNITS, STEPS_PER_UNIT, buildItems, type ItemTemplate, type StepDef } from "./curriculum";

/** Words learned (FSRS Review cards) needed at each milestone (F11 table; the middle ones interpolated). */
export const MILESTONE_WORDS = [2500, 4000, 5000, 6000] as const;
/** Minutes of the exam-mode test the check is graded on. */
export const MILESTONE_MINUTES = 165;

export const milestoneItemKey = (m: number) => `m${m}c1`;
export const retrySegmentKey = (m: number, r: number) => `m${m}r${r}`;
export const retryItemKey = (m: number, r: number, step: number, item: number) => `m${m}r${r}s${step}i${item}`;

/** What a retry unit works on: the skills under the floor (or the weakest when only the overall is short), and words. */
export type RetryFocus = { skills: SkillCode[]; words: boolean };

/** The trophy: an 11th step after the last unit of milestone `m`, one item (the check). */
export function milestoneStep(m: number): StepDef {
  const unit = MILESTONE_UNITS[m - 1];
  return {
    unit,
    index: STEPS_PER_UNIT + 1,
    no: 1000 + m,
    type: "milestone",
    items: [{ key: milestoneItemKey(m), kind: "milestone_check", planned: "milestone_check", skill: null, minutes: MILESTONE_MINUTES, questionType: null }],
    segment: String(unit),
    retryOf: null,
    milestone: m,
  };
}

/** Practice of a weak skill: foundation (milestone 1) stays below IELTS question types, later milestones practise them. */
const SKILL_PRACTICE: Record<SkillCode, (m: number) => readonly ItemTemplate[]> = {
  l: (m) => (m === 1 ? [["listening_graded", 25], ["dictation", 15]] : [["listening", 30], ["dictation", 15]]),
  r: (m) => (m === 1 ? [["reading_graded", 30]] : [["reading", 30]]),
  w: (m) => (m === 1 ? [["writing_paragraph", 25]] : [["writing_t2", 40], ["writing_t1", 30]]),
  s: () => [["speaking", 20]],
};

function practice(m: number, focus: RetryFocus, turn: number): ItemTemplate | null {
  if (!focus.skills.length) return null;
  const skill = focus.skills[turn % focus.skills.length];
  const options = SKILL_PRACTICE[skill](m);
  return options[Math.floor(turn / focus.skills.length) % options.length];
}

function retryTemplate(m: number, focus: RetryFocus, index: number): ItemTemplate[] {
  if (index === STEPS_PER_UNIT) return [["vocab_review", 15], ["milestone_check", MILESTONE_MINUTES]];
  const skill = practice(m, focus, index - 1);
  if (index === STEPS_PER_UNIT - 1) return [["vocab_review", 15], ["grammar_check", 20], skill ?? ["vocab_new", 10]];
  const items: ItemTemplate[] = [["vocab_review", 10]];
  if (focus.words) items.push(["vocab_new", 10]);
  if (skill) items.push(skill);
  else items.push(m === 1 ? ["dictation", 15] : ["collocation", 10]);
  if (index % 2 === 1 || !focus.words) items.push(["grammar", 20]);
  return items;
}

/** Steps of retry unit `r` of milestone `m`: 8 practice steps, a review, and the check again in step 10. */
export function retryStepsOf(m: number, r: number, focus: RetryFocus): StepDef[] {
  const unit = MILESTONE_UNITS[m - 1];
  return Array.from({ length: STEPS_PER_UNIT }, (_, i) => {
    const index = i + 1;
    return {
      unit,
      index,
      no: 100000 + m * 10000 + r * 10 + index,
      type: index === STEPS_PER_UNIT ? "check" : index === STEPS_PER_UNIT - 1 ? "review" : "learn",
      items: buildItems(unit, index, retryTemplate(m, focus, index), undefined, (item) => retryItemKey(m, r, index, item)),
      segment: retrySegmentKey(m, r),
      retryOf: m,
      milestone: null,
    };
  });
}

export type MilestoneValues = { overall: number; bands: Record<SkillCode, number>; words: number };
export type MilestoneEvaluation = {
  target: number;
  /** Lowest band each skill may have: target − 0.5. */
  floor: number;
  wordsNeeded: number;
  overallOk: boolean;
  lowSkills: SkillCode[];
  wordsMissing: number;
  passed: boolean;
  /** What a retry unit works on when the check is not passed (empty when passed). */
  focus: RetryFocus;
};

/** Band a milestone asks for: its default band, never above the learner's own target. */
export const milestoneTarget = (m: number, targetOverall: number) => Math.min(MILESTONE_BANDS[m - 1], targetOverall);

/** The 3 conditions: overall ≥ target · each skill ≥ target − 0.5 · words learned ≥ the milestone's count. */
export function evaluateMilestone(m: number, targetOverall: number, values: MilestoneValues): MilestoneEvaluation {
  const target = milestoneTarget(m, targetOverall);
  const floor = target - 0.5;
  const wordsNeeded = MILESTONE_WORDS[m - 1];
  const overallOk = values.overall >= target;
  const lowSkills = SKILL_CODES.filter((s) => values.bands[s] < floor);
  const wordsMissing = Math.max(0, wordsNeeded - values.words);
  const passed = overallOk && !lowSkills.length && !wordsMissing;
  // Only the overall is short: work on the two weakest skills.
  const weakest = [...SKILL_CODES].sort((a, b) => values.bands[a] - values.bands[b]).slice(0, 2);
  const skills = passed ? [] : lowSkills.length ? lowSkills : overallOk ? [] : weakest;
  return { target, floor, wordsNeeded, overallOk, lowSkills, wordsMissing, passed, focus: { skills, words: !passed && wordsMissing > 0 } };
}
