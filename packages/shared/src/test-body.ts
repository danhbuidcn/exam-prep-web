export type EvidenceSpan = { sectionIndex: number; start: number; end: number; text: string };
export type ParaphrasePair = { question: string; passage: string };

export type TestQuestion = {
  id: string;
  number: number;
  prompt: string;
  choices?: { key: string; text: string }[];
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

export type AttemptAnswer = { value?: string | string[]; flagged?: boolean; reason?: ErrorReason };

export type AttemptAnswers = Record<string, AttemptAnswer>;

export const ERROR_REASONS = ["time_out", "unknown_word", "trap", "paraphrase"] as const;
export type ErrorReason = (typeof ERROR_REASONS)[number];
