// Shape of `tests.body` (Content project) and of `attempts.answers` (Personal project). See db-content.md.

export type EvidenceSpan = { sectionIndex: number; start: number; end: number; text: string };
export type ParaphrasePair = { question: string; passage: string };

export type TestQuestion = {
  id: string;
  number: number;
  prompt: string;
  choices?: { key: string; text: string }[];
  /** Single question: accepted spellings. Choose-N: the N correct letters, one per point. */
  answers: string[];
  selectCount?: number;
  explanation?: string;
  evidenceSpan?: EvidenceSpan;
  paraphrasePairs?: ParaphrasePair[];
  keywords?: string[];
};

export type TestGroup = {
  id: string;
  sortOrder: number;
  type: string;
  instructions: string;
  wordLimit?: number;
  options?: { key: string; text: string }[];
  questions: TestQuestion[];
};

export type TestSection = {
  partNumber: number;
  title: string;
  topic?: string;
  questionFrom: number;
  questionTo: number;
  paragraphs?: { label: string; text: string }[];
  audioPath?: string;
  transcript?: { speaker: string; text: string }[];
  groups: TestGroup[];
};

export type TestBody = { sections: TestSection[] };

/** One saved answer. `value` is a string, or the chosen letters for choose-N. `reason` is set only when the learner changed it. */
export type AttemptAnswer = { value?: string | string[]; flagged?: boolean; reason?: ErrorReason };

export type AttemptAnswers = Record<string, AttemptAnswer>;

export const ERROR_REASONS = ["time_out", "unknown_word", "trap", "paraphrase"] as const;
export type ErrorReason = (typeof ERROR_REASONS)[number];
