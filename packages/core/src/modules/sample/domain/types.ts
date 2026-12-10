import type { Chart } from "@exam-prep/shared";

export type WritingType = "t2" | "a1" | "g1";
export type SpeakingPart = 1 | 2 | 3;

export type Criterion = "task" | "coherence" | "lexical" | "grammar" | "fluency" | "pronunciation";

export type AnalysisBase = { criterion: Criterion; quote: string };
export type Analysis = AnalysisBase & { note: string };

export type PhraseBase = { en: string; example: string };
export type Phrase = PhraseBase & { meaning: string };
export type Faq = { q: string; a: string };

type CommonBase = { slug: string; title: string; analysis: AnalysisBase[]; phrases: PhraseBase[] };
type Common = { slug: string; title: string; keywords: string[]; analysis: Analysis[]; phrases: Phrase[]; faq: Faq[] };

type WritingFields = { kind: "writing"; type: WritingType; prompt: string; chart?: Chart; paragraphs: string[] };
export type WritingSampleBase = CommonBase & WritingFields;
export type WritingSample = Common & WritingFields;

export type SpeakingItemBase = { question: string; cue?: string[]; answer: string };
export type SpeakingItem = SpeakingItemBase & { strategy: string };

export type SpeakingSampleBase = CommonBase & { kind: "speaking"; part: SpeakingPart; items: SpeakingItemBase[] };
export type SpeakingSample = Common & { kind: "speaking"; part: SpeakingPart; items: SpeakingItem[] };

export type Sample = WritingSample | SpeakingSample;
