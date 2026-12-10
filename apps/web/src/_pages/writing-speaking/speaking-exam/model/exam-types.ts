export const CRITERIA = ["fluency", "lexical", "grammar", "pronunciation"] as const;
export type Crit = (typeof CRITERIA)[number];
export type Graded = {
  bands: Record<Crit, number>;
  comment: string;
  better_answer: string;
  mispronounced: { word: string; ipa?: string; tip: string }[];
  overall: number;
};
export type Outcome = { status: "done"; result: Graded } | { status: "too_short" | "noai" | "failed" } | { status: "quota"; scope: string };
export type Summary = {
  bands: Record<Crit, number>;
  overall: number;
  focus: { criterion: Crit; comment: string };
  answers: { part: number; question: string; overall: number; comment: string; betterAnswer: string }[];
  mispronounced: Graded["mispronounced"];
};
export type ExamPhase = "ready" | "prep" | "rec" | "grading" | "fb" | "silent" | "short" | "quota" | "noai" | "failed";
export type GradedAnswer = { part: 1 | 2 | 3; question: string; result: Graded };

export const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
export const band = (n: number) => n.toFixed(1);
