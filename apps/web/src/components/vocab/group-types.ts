import type {
  GroupCard,
  GroupDetail,
  GroupList,
  GroupSentenceResult,
  GroupType,
  GroupWord,
  RootCard,
  RootDetail,
  VocabOverview,
  WordEntry,
  WordPage,
} from "@exam-prep/core";

export type {
  GroupCard,
  GroupDetail,
  GroupList,
  GroupSentenceResult,
  GroupType,
  GroupWord,
  RootCard,
  RootDetail,
  VocabOverview,
  WordEntry,
  WordPage,
};

export type GroupDone = { xp: number; words: number; newWords: number; cards: number; nextSlug: string | null };
export type OverviewWithAi = VocabOverview & { aiAvailable: boolean };
export const GROUP_TYPES: GroupType[] = ["root", "topic", "family", "collocation", "synonym"];

export type GroupFilter = GroupType | "all";
export const toGroupFilter = (v: string | undefined): GroupFilter => (GROUP_TYPES.includes(v as GroupType) ? (v as GroupType) : "all");
