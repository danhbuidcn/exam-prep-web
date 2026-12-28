export type DictationLesson = {
  id: string;
  title: string;
  titleVi: string | null;
  sentences: {
    audioUrl: string | null;
    boxes: number;
    pieces: { lead: string; trail: string; word: number; length: number; shown: string | null }[];
  }[];
  attempt: { id: string; index: number; results: unknown[] } | null;
  nextId: string | null;
  lastDoneId: string | null;
};
export type CheckResult = {
  marks: boolean[];
  expected: string[];
  correct: number;
  total: number;
  firstScore: { xp: number } | null;
  text: string;
  vi: string;
};
export type Summary = { accuracy: number | null; hints: number; xp: number; wrongWords: string[] };
