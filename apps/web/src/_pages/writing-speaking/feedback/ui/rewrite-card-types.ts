import type { RewriteCardView } from "@/features/writing-speaking";

export type SentenceCard = Extract<RewriteCardView, { kind: "sentence" }>;

export type VocabCard = Extract<RewriteCardView, { kind: "vocab" }>;

export type CheckResult =
  | {
      status: "done";
      fixedCount: number;
      total: number;
      remaining: string[];
      feedback: string;
      xp: number;
      upgraded: string;
      keepPhrases: { phrase: string; meaning_vi: string }[];
    }
  | { status: "quota" | "unavailable" | "failed" };
