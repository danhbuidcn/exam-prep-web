// Response shapes of /api/v1/ielts/vocab/* used by the vocab screens (see apps/api/src/s3-routes.ts).
import type { LibraryWord, MasteryStatus, MyWord, PreviewRow, SessionStep, SrsSettings, WordKind, WordSource } from "@exam-prep/core";

export type { LibraryWord, MasteryStatus, MyWord, PreviewRow, SessionStep, SrsSettings, WordKind, WordSource };

export type ItemState = { userWordId: string | null; status: MasteryStatus };
export type LibraryItem = LibraryWord & ItemState;

export type Today = { due: number; fresh: number; aiAvailable: boolean };

export type Deck = { id: string; slug: string; title: string; cefr: string; topic: string; total: number; mastered: number; learning: number; fresh: number };

export type Collocation = ItemState & { id: string; phrase: string; topic: string; meaning_vi: string | null; example: string | null; cefr: string | null };

export type PhrasalVerb = ItemState & {
  id: string;
  phrase: string;
  verb: string;
  particle: string;
  topic: string | null;
  pattern: string | null;
  type: "separable" | "inseparable" | "intransitive" | null;
  register: "writing_ok" | "speaking_only" | null;
  formal_alt: string | null;
  band: number | null;
  senses: { definition_en?: string; meaning_vi?: string; example?: string }[];
  freq_rank: number | null;
};

export type Idea = {
  id: string;
  topic: string;
  side: "for" | "against";
  claim: string;
  reason: string | null;
  example: string | null;
  explanation_vi: string | null;
  band: number | null;
  use_for: string[];
};
export type MyIdea = { id: string; idea_ref: string | null; topic: string | null; text: string; created_at: string };

export type WordGroup = { source: WordSource; sourceTitle: string | null; sourceRef: string | null; total: number; due: number; fresh: number };
export type MyWordsPage = { total: number; filteredTotal: number; groups: WordGroup[]; words: MyWord[] };
export type MyWordsList = MyWordsPage & { q: string; filters: Record<string, string>; facets: Record<string, Record<string, number>> };

export type SrsSettingsWithAi = SrsSettings & { aiAvailable: boolean };
