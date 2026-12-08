export const HOURS_PER_BAND = { min: 150, max: 250 } as const;
export const ASSUMED_START_BAND = 3.0;

export type StudyPlanInput = {
  minutesPerDay: number;
  daysPerWeek: number;
  currentBand: number | null;
  targetBand: number;
  examDate: string | null;
  today: string;
};

export type StudyPlan = {
  hoursPerWeek: number;
  bandsToGain: number;
  hoursNeeded: { min: number; max: number };
  hoursAvailable: number | null;
  veryAmbitious: boolean;
};

const round1 = (n: number) => Math.round(n * 10) / 10;
const dayNumber = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 86_400_000;

export function studyPlan(i: StudyPlanInput): StudyPlan {
  const hoursPerWeek = round1((i.minutesPerDay * i.daysPerWeek) / 60);
  const bandsToGain = Math.max(0, i.targetBand - (i.currentBand ?? ASSUMED_START_BAND));
  const hoursNeeded = { min: Math.round(bandsToGain * HOURS_PER_BAND.min), max: Math.round(bandsToGain * HOURS_PER_BAND.max) };
  const days = i.examDate ? Math.max(0, dayNumber(i.examDate) - dayNumber(i.today)) : null;
  const hoursAvailable = days === null ? null : Math.round((days / 7) * hoursPerWeek);
  return {
    hoursPerWeek,
    bandsToGain,
    hoursNeeded,
    hoursAvailable,
    veryAmbitious: hoursAvailable !== null && hoursAvailable < hoursNeeded.min,
  };
}
