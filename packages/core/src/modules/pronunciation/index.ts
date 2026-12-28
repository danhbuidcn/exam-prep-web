import type { UserContext } from "../../platform/user-context";
import { getTranscriber } from "../writing-speaking";
import * as finishing from "./application/finish-pronunciation";
import * as practice from "./application/practice-pronunciation";
import type { PronunciationPorts } from "./application/pronunciation-ports";
import * as path from "./application/read-pronunciation-path";
import type { PronAnswer } from "./domain/grade";
import { supabasePronunciationContent } from "./infrastructure/supabase-pronunciation-content";
import {
  supabasePronunciationAttempts,
  supabasePronunciationMistakes,
  supabasePronunciationProgress,
} from "./infrastructure/supabase-pronunciation-learner";
import { transcriberSpeech } from "./infrastructure/transcriber-speech";

export {
  PASS_PERCENT,
  PRON_ITEM_TYPES,
  audioBeforeAnswer,
  correctAnswer,
  gradeItem,
  gradeSay,
  groupLetters,
  itemForLearner,
  itemLabel,
  normalizeWords,
  plainWord,
  sayTargets,
  scorePercent,
  type PronAnswer,
  type PronItem,
  type PronItemType,
  type PronItemView,
} from "./domain/grade";
export {
  PRON_PLANNED_STEPS,
  PRON_UNITS,
  composeReview,
  currentStep,
  nextStepOf,
  pathOrder,
  reviewCardSteps,
  stepStates,
  unitStepCounts,
  type PronProgressRow,
  type PronStepInfo,
  type PronStepKind,
  type PronStepState,
  type PronStepStatus,
} from "./domain/path";
export type {
  PronCard,
  PronCheck,
  PronKey,
  PronLearnerItem,
  PronPathStep,
  PronPathUnit,
  PronPathView,
  PronResult,
  PronSayCheck,
  PronStepRef,
  PronStepView,
  PronWrongItem,
} from "./domain/pronunciation-types";
export { SOUNDS, SOUND_FAMILIES, type Sound, type SoundFamily } from "./domain/sounds";
export { clearPronunciationCache } from "./infrastructure/supabase-pronunciation-content";

const portsOf = (ctx: UserContext): PronunciationPorts => ({
  content: supabasePronunciationContent(),
  progress: supabasePronunciationProgress(ctx.db),
  mistakes: supabasePronunciationMistakes(ctx.db),
  attempts: supabasePronunciationAttempts(ctx.db),
  speech: transcriberSpeech(getTranscriber()),
  userId: ctx.userId,
  now: () => new Date(),
});

export const readPronunciationPath = (ctx: UserContext) => path.readPronunciationPath(portsOf(ctx));
export const nextPronunciationStep = (ctx: UserContext) => path.nextPronunciationStep(portsOf(ctx));
export const readPronunciationStep = (ctx: UserContext, code: string) => path.readPronunciationStep(portsOf(ctx), code);
export const startPronunciationAttempt = (ctx: UserContext, code: string) => practice.startPronunciationAttempt(portsOf(ctx), code);
export const answerPronunciationItem = (ctx: UserContext, attemptId: string, input: { index: number; value: PronAnswer }) =>
  practice.answerPronunciationItem(portsOf(ctx), attemptId, input);
export const sayPronunciationItem = (
  ctx: UserContext,
  attemptId: string,
  input: { index: number; audio: Uint8Array; mimeType: string; durationMs: number },
) => practice.sayPronunciationItem(portsOf(ctx), attemptId, input);
export const readLastPronunciationResult = (ctx: UserContext, code: string) => finishing.readLastPronunciationResult(portsOf(ctx), code);
export const finishPronunciationAttempt = (ctx: UserContext, attemptId: string) =>
  finishing.finishPronunciationAttempt(portsOf(ctx), attemptId);
