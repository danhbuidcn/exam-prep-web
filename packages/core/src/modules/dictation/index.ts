import type { UserContext } from "../../platform/user-context";
import { awardXpOnce } from "../progress";
import * as browse from "./application/browse-dictation";
import * as practice from "./application/practice-dictation";
import type { DictationMode } from "./domain/dictation";
import { supabaseDictationAttempts } from "./infrastructure/supabase-dictation-attempts";
import { supabaseDictationContent } from "./infrastructure/supabase-dictation-content";

export { DICTATION_LIST } from "./application/browse-dictation";
export { DICTATION_REVEAL_HINTS, type DictationMode } from "./domain/dictation";

const portsOf = (ctx: UserContext): practice.DictationPorts => ({
  content: supabaseDictationContent(),
  attempts: supabaseDictationAttempts(ctx.db),
  xp: { awardSentenceOnce: (ref, xp) => awardXpOnce(ctx, "dictation_sentence", ref, xp) },
  userId: ctx.userId,
});

export const listDictation = (ctx: UserContext) => browse.listDictation(portsOf(ctx));
export const listDictationPage = (ctx: UserContext, raw: Record<string, string | undefined>) => browse.listDictationPage(portsOf(ctx), raw);
export const getDictation = (ctx: UserContext, id: string, mode: DictationMode) => browse.getDictation(portsOf(ctx), id, mode);
export const startDictation = (ctx: UserContext, id: string, mode: DictationMode) => practice.startDictation(portsOf(ctx), id, mode);
export const checkDictationSentence = (ctx: UserContext, attemptId: string, input: { index: number; answers: string[] }) =>
  practice.checkDictationSentence(portsOf(ctx), attemptId, input);
export const dictationHint = (ctx: UserContext, attemptId: string, input: { index: number; box: number }) =>
  practice.dictationHint(portsOf(ctx), attemptId, input);
export const revealDictationSentence = (ctx: UserContext, attemptId: string, index: number) =>
  practice.revealDictationSentence(portsOf(ctx), attemptId, index);
export const saveDictationPosition = (ctx: UserContext, attemptId: string, index: number) =>
  practice.saveDictationPosition(portsOf(ctx), attemptId, index);
export const dictationSummary = (ctx: UserContext, attemptId: string) => practice.dictationSummary(portsOf(ctx), attemptId);
