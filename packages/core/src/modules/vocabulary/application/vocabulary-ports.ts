import type { GroupProgressStore, SrsStore, UserWordStore, VocabularyAi, VocabularyXp, WordLibrary } from "../domain/vocabulary-repository";

export type VocabularyPorts = {
  library: WordLibrary;
  words: UserWordStore;
  srs: SrsStore;
  groups: GroupProgressStore;
  ai: VocabularyAi;
  xp: VocabularyXp;
  userId: string;
  now: () => Date;
};
