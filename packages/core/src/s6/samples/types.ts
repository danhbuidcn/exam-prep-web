import type { Chart } from "../../ws/prompts-repo";

export type WritingType = "t2" | "a1" | "g1";
export type SpeakingPart = 1 | 2 | 3;

/** The 4 IELTS criteria of a skill: Writing (task, coherence, lexical, grammar) or Speaking (fluency, lexical, grammar, pronunciation). */
export type Criterion = "task" | "coherence" | "lexical" | "grammar" | "fluency" | "pronunciation";

export type Analysis = {
  criterion: Criterion;
  /** Vietnamese explanation of why this part earns band 9. */
  vi: string;
  /** A short quote from the sample that shows it. */
  quote: string;
};

export type Phrase = { en: string; vi: string; example: string };
export type Faq = { q: string; a: string };

type Common = {
  /** URL slug, unique across all samples. */
  slug: string;
  /** English title shown on cards. */
  title: string;
  /** Search keywords (Vietnamese and English), also shown on the card. */
  keywords: string[];
  analysis: Analysis[];
  /** Exactly 6. */
  phrases: Phrase[];
  faq: Faq[];
};

export type WritingSample = Common & {
  kind: "writing";
  type: WritingType;
  prompt: string;
  /** Task 1 Academic only. */
  chart?: Chart;
  /** The sample, one entry per paragraph (a letter includes greeting and sign-off). */
  paragraphs: string[];
};

export type SpeakingItem = {
  question: string;
  /** Part 2 cue card lines ("You should say: …"). */
  cue?: string[];
  answer: string;
  /** Vietnamese label of the tactic, e.g. "trả lời rồi mở rộng bằng chi tiết". */
  strategy: string;
};

export type SpeakingSample = Common & {
  kind: "speaking";
  part: SpeakingPart;
  items: SpeakingItem[];
};

export type Sample = WritingSample | SpeakingSample;
