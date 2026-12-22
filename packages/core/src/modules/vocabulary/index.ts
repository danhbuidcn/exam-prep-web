import { aiAvailable, askNow } from "../../platform/ai/ai-jobs";
import type { UserContext } from "../../platform/user-context";
import { awardXpOnce } from "../progress";
import * as groupDetail from "./application/groups/detail";
import * as groupFinish from "./application/groups/finish";
import * as groupList from "./application/groups/list";
import * as groupOverview from "./application/groups/overview";
import * as groupRoot from "./application/groups/root";
import * as srsSession from "./application/srs/session";
import * as srsSettings from "./application/srs/settings";
import * as addWords from "./application/vocab/add-words";
import * as library from "./application/vocab/library";
import * as lists from "./application/vocab/lists";
import * as myWords from "./application/vocab/my-words";
import type { VocabularyPorts } from "./application/vocabulary-ports";
import type { GroupDoneInput } from "./domain/group-types";
import type { SaveWordInput } from "./domain/library-word";
import type { SrsSettings } from "./domain/srs-session";
import type { LibraryFilter } from "./domain/vocabulary-repository";
import { sentenceCheck } from "./infrastructure/ai-handlers";
import { supabaseGroupProgress, supabaseSrs, supabaseUserWords } from "./infrastructure/supabase-user-words";
import { supabaseWordLibrary } from "./infrastructure/supabase-word-library";

export { grammarCheck, grammarSentence, sentenceCheck, vocabLookup } from "./infrastructure/ai-handlers";
export { GROUP_LIST, ROOT_LIST } from "./application/groups/list";
export { normalizeContrast } from "./application/groups/detail";
export { nextGroupOf } from "./domain/group-rows";
export type * from "./domain/group-types";
export { masteryOf } from "../study";
export {
  EXERCISES,
  cloze,
  exerciseFor,
  type Exercise,
  type SessionStep,
  type SessionWord,
  type SrsSettings,
  type VocabMode,
} from "./domain/srs-session";
export { MY_WORDS_LIST } from "./application/vocab/my-words";
export { COLLOCATION_LIST, PHRASAL_LIST } from "./application/vocab/lists";
export type { PreviewRow } from "./application/vocab/add-words";
export {
  PAGE_SIZE,
  toLibraryWord,
  type LibraryWord,
  type MyState,
  type MyWord,
  type SaveWordInput,
  type WordKind,
  type WordSource,
} from "./domain/library-word";
export type { LibraryFilter } from "./domain/vocabulary-repository";
export {
  GROUP_TYPES,
  blankWord,
  contextSentence,
  findForm,
  firstSense,
  hashOf,
  parsePassage,
  seeded,
  shuffleOptions,
  wordForms,
  type EntryPart,
  type EntrySense,
  type GroupType,
  type PassageSegment,
  type WordEntry,
} from "./domain/word-entry";
export { MAX_IMPORT_BYTES, MAX_IMPORT_ROWS, parseWordFile, parseWordList, type ParsedWord } from "./domain/word-list";

const wordLibrary = supabaseWordLibrary();

const portsOf = (ctx: UserContext): VocabularyPorts => ({
  library: wordLibrary,
  words: supabaseUserWords(ctx.db),
  srs: supabaseSrs(ctx.db),
  groups: supabaseGroupProgress(ctx.db),
  ai: {
    available: () => aiAvailable(ctx.userId),
    checkSentence: (word, sentence) => askNow(sentenceCheck, { word, sentence }, ctx.userId),
  },
  xp: { awardSessionOnce: (ref) => awardXpOnce(ctx, "vocab_session", ref) },
  userId: ctx.userId,
  now: () => new Date(),
});

type Raw = Record<string, string | undefined>;

export const wordsByIds = (ids: string[]) => myWords.wordsByIds(wordLibrary, ids);
export const libraryLevels = () => library.libraryLevels({ library: wordLibrary });
export const lookupLibrary = (text: string) => library.lookupLibrary({ library: wordLibrary }, text);

export const myStates = (ctx: UserContext, refs?: string[]) => myWords.myStates(portsOf(ctx), refs);
export const saveWord = (ctx: UserContext, input: SaveWordInput) => myWords.saveWord(portsOf(ctx), input);
export const updateMeaning = (ctx: UserContext, id: string, meaning: string | null) => myWords.updateMeaning(portsOf(ctx), id, meaning);
export const deleteWord = (ctx: UserContext, id: string) => myWords.deleteWord(portsOf(ctx), id);
export const resolveMyWords = (ctx: UserContext) => myWords.resolveMyWords(portsOf(ctx));
export const listMyWords = (ctx: UserContext, raw: Raw) => myWords.listMyWords(portsOf(ctx), raw);
export const vocabToday = (ctx: UserContext) => myWords.vocabToday(portsOf(ctx));
export const listLibrary = (ctx: UserContext, filter: LibraryFilter) => library.listLibrary(portsOf(ctx), filter);
export const saveTen = (ctx: UserContext, filter: LibraryFilter, random: boolean) => library.saveTen(portsOf(ctx), filter, random);
export const listDecks = (ctx: UserContext, cefr?: string) => library.listDecks(portsOf(ctx), cefr);
export const deckWords = (ctx: UserContext, deckId: string) => library.deckWords(portsOf(ctx), deckId);
export const saveDeckTen = (ctx: UserContext, deckId: string) => library.saveDeckTen(portsOf(ctx), deckId);
export const listCollocations = (ctx: UserContext) => lists.listCollocations(portsOf(ctx));
export const listPhrasalVerbs = (ctx: UserContext) => lists.listPhrasalVerbs(portsOf(ctx));
export const listCollocationPage = (ctx: UserContext, raw: Raw) => lists.listCollocationPage(portsOf(ctx), raw);
export const listPhrasalPage = (ctx: UserContext, raw: Raw) => lists.listPhrasalPage(portsOf(ctx), raw);
export const listIdeas = (ctx: UserContext) => lists.listIdeas(portsOf(ctx));
export const saveIdea = (ctx: UserContext, input: { text: string; topic?: string | null; ideaRef?: string | null }) =>
  lists.saveIdea(portsOf(ctx), input);
export const deleteIdea = (ctx: UserContext, id: string) => lists.deleteIdea(portsOf(ctx), id);
export const previewWords = (ctx: UserContext, raw: string, format: "list" | "file") => addWords.previewWords(portsOf(ctx), raw, format);
export const importWords = (ctx: UserContext, raw: string, format: "list" | "file") => addWords.importWords(portsOf(ctx), raw, format);

export const listGroups = (ctx: UserContext) => groupList.listGroups(portsOf(ctx));
export const listGroupPage = (ctx: UserContext, raw: Raw) => groupList.listGroupPage(portsOf(ctx), raw);
export const listRootPage = (ctx: UserContext, raw: Raw) => groupList.listRootPage(portsOf(ctx), raw);
export const nextGroupSlug = (ctx: UserContext) => groupList.nextGroupSlug(portsOf(ctx));
export const getGroup = (ctx: UserContext, slug: string) => groupDetail.getGroup(portsOf(ctx), slug);
export const completeGroup = (ctx: UserContext, slug: string, input: GroupDoneInput) =>
  groupFinish.completeGroup(portsOf(ctx), slug, input);
export const checkGroupSentence = (ctx: UserContext, slug: string, sentence: string) =>
  groupFinish.checkGroupSentence(portsOf(ctx), slug, sentence);
export const getRoot = (ctx: UserContext, slug: string) => groupRoot.getRoot(portsOf(ctx), slug);
export const getWordPage = (ctx: UserContext, lemma: string) => groupRoot.getWordPage(portsOf(ctx), lemma);
export const vocabOverview = (ctx: UserContext, timezone: string, now?: Date) =>
  groupOverview.vocabOverview(portsOf(ctx), timezone, now ?? new Date());

export const readSrsSettings = (ctx: UserContext) => srsSettings.readSrsSettings(portsOf(ctx));
export const updateSrsSettings = (ctx: UserContext, settings: SrsSettings) => srsSettings.updateSrsSettings(portsOf(ctx), settings);
export const startSession = (ctx: UserContext, input: { kind: "new" | "review"; userWordIds?: string[] }) =>
  srsSession.startSession(portsOf(ctx), input);
export const answerStep = (ctx: UserContext, input: Parameters<typeof srsSession.answerStep>[1]) =>
  srsSession.answerStep(portsOf(ctx), input);
export const finishSession = (ctx: UserContext, sessionId: string) => srsSession.finishSession(portsOf(ctx), sessionId);
export const reviewedItemCount = (ctx: UserContext) => srsSession.reviewedItemCount(portsOf(ctx));
export const checkSentence = (ctx: UserContext, word: string, sentence: string) => srsSession.checkSentence(portsOf(ctx), word, sentence);
