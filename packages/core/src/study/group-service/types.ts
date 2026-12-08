import type { EntryPart, GroupType, PassageSegment, WordEntry } from "../word-entry";
import type { MasteryStatus } from "../srs";

export interface GroupCard {
  slug: string;
  type: GroupType;
  cefr: string;
  topic: string;
  titleEn: string;
  titleVi: string;
  wordCount: number;
  minutes: number | null;
  rootSlug: string | null;
  rootPart: string | null;
  status: "done" | "next" | "todo";
  /** Only for done groups: share of practice questions answered right on the first try (0–100). */
  accuracy: number | null;
}

export interface RootCard {
  slug: string;
  form: string;
  alt: string;
  meaningVi: string;
  cefr: string;
  wordCount: number;
  groupsTotal: number;
  groupsDone: number;
}

export interface GroupList {
  groups: GroupCard[];
  /** Roots that have at least one written group. */
  roots: RootCard[];
  /** Roots with no group written yet ("Sắp có"). */
  next: { slug: string; titleVi: string; titleEn: string; type: GroupType; cefr: string; wordCount: number } | null;
  doneCount: number;
  total: number;
  due: number;
  fresh: number;
  aiAvailable: boolean;
}

export interface GroupWord {
  id: string;
  lemma: string;
  pos: string;
  cefr: string | null;
  ipaUk: string | null;
  ipaUs: string | null;
  forms: string[];
  entry: WordEntry;
}

export interface Mcq {
  q: string;
  options: string[];
  answer: number;
  whyVi: string;
}

export interface GroupExercises {
  fill: Mcq | null;
  coll: Mcq | null;
  form: (Mcq & { kindVi: string }) | null;
  listen: { say: string; hintVi: string; answer: string } | null;
  recall: Mcq | null;
  write: { promptVi: string } | null;
}

export interface GroupContrast {
  titleVi: string | null;
  rows: { label: string; noteVi: string; exampleEn: string | null }[];
}

export interface GroupDetail {
  slug: string;
  type: GroupType;
  cefr: string;
  topic: string;
  titleEn: string;
  titleVi: string;
  hookVi: string | null;
  linkVi: string | null;
  minutes: number;
  /** Shape depends on `type` (see word-groups-format.md); null for root groups. */
  diagram: unknown;
  passage: PassageSegment[];
  passageVi: string;
  contrast: GroupContrast | null;
  words: GroupWord[];
  root: { slug: string; form: string; alt: string; forms: string[]; meaningVi: string; part: string | null } | null;
  exercises: GroupExercises;
  /** Match step: `words[i]` goes with `definitions[match[i]]`. */
  match: { words: string[]; definitions: string[]; match: number[] };
  progress: { done: boolean; firstTryCorrect: number; questions: number } | null;
  nextSlug: string | null;
  aiAvailable: boolean;
}

export interface GroupDoneInput {
  firstTryCorrect: number;
  questions: number;
}

export type GroupSentenceResult =
  | { status: "few"; used: string[] }
  | { status: "done"; used: string[]; grammarOk: boolean; noteVi: string }
  | { status: "unavailable" | "quota" | "timeout" | "error"; used: string[] };

export interface RootWord {
  id: string;
  lemma: string;
  pos: string;
  cefr: string | null;
  meaningVi: string | null;
  parts: EntryPart[];
  hasEntry: boolean;
}

export interface RootDetail {
  slug: string;
  form: string;
  alt: string;
  forms: string[];
  meaningVi: string;
  cefr: string;
  originNoteVi: string;
  affixes: { text: string; gloss_vi: string }[];
  words: RootWord[];
  groups: { slug: string; titleVi: string; titleEn: string; part: string | null; wordCount: number; done: boolean; status: GroupCard["status"] }[];
}

export interface WordPage {
  lemma: string;
  entries: (GroupWord & { userWordId: string | null; status: MasteryStatus })[];
  group: { slug: string; titleVi: string; titleEn: string } | null;
}

export interface VocabOverview {
  due: number;
  recognition: number;
  production: number;
  /** Cards due on each of the next 7 days (index 0 = today, including overdue cards). */
  upcoming: number[];
  mine: { total: number; mastered: number; learning: number; fresh: number };
  groups: { done: number; total: number };
  todayDone: { review: boolean; group: boolean };
}
