import type { Chart } from "../../ws/prompts-repo";

export type WritingType = "t2" | "a1" | "g1";
export type SpeakingPart = 1 | 2 | 3;

export type Criterion = "task" | "coherence" | "lexical" | "grammar" | "fluency" | "pronunciation";

export type Analysis = {
  criterion: Criterion;
  vi: string;
  quote: string;
};

export type Phrase = { en: string; vi: string; example: string };
export type Faq = { q: string; a: string };

type Common = {
  slug: string;
  title: string;
  keywords: string[];
  analysis: Analysis[];
  phrases: Phrase[];
  faq: Faq[];
};

export type WritingSample = Common & {
  kind: "writing";
  type: WritingType;
  prompt: string;
  chart?: Chart;
  paragraphs: string[];
};

export type SpeakingItem = {
  question: string;
  cue?: string[];
  answer: string;
  strategy: string;
};

export type SpeakingSample = Common & {
  kind: "speaking";
  part: SpeakingPart;
  items: SpeakingItem[];
};

export type Sample = WritingSample | SpeakingSample;
