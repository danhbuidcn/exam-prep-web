import type {
  impromptuHistory,
  listFeedback,
  listSpeaking,
  listWriting,
  listWsMistakes,
  rewriteCards,
  speakingForTaking,
  speakingResult,
  spinImpromptu,
  writingForTaking,
  writingResult,
} from "@exam-prep/core";

type R<F extends (...args: never[]) => unknown> = Awaited<ReturnType<F>>;

export type WritingList = R<typeof listWriting>;
export type SpeakingList = R<typeof listSpeaking>;
export type WritingTaking = R<typeof writingForTaking>;
export type SpeakingTaking = R<typeof speakingForTaking>;
export type WritingResultView = R<typeof writingResult>;
export type SpeakingResultView = R<typeof speakingResult>;
export type CardsView = R<typeof rewriteCards>;
export type RewriteCardView = CardsView["cards"][number];
export type FeedbackList = R<typeof listFeedback>;
export type WsMistakes = R<typeof listWsMistakes>;
export type SpinResult = R<typeof spinImpromptu>;
export type ImpromptuHistory = R<typeof impromptuHistory>;
