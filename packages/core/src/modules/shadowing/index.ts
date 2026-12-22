import { randomUUID } from "node:crypto";
import type { UserContext } from "../../platform/user-context";
import { XP, awardXpOnce } from "../progress";
import { speakingTests, type SpeakingTest } from "../writing-speaking";
import * as userAudio from "./application/manage-user-audio";
import * as practice from "./application/practice-shadowing";
import type { SpeakingPrompts } from "./domain/shadow-lesson";
import { supabaseShadowingLibrary } from "./infrastructure/supabase-shadowing-library";
import { supabaseStorySeenMarker } from "./infrastructure/supabase-story-seen-marker";
import { supabaseUserAudio, supabaseUserAudioFiles } from "./infrastructure/supabase-user-audio";

export { SHADOW_XP_MIN, autoStopSeconds, scoreShadow, shadowLabel } from "./domain/score";
export type { ShadowLabel, ShadowMark, ShadowScore, ShadowWord } from "./domain/score";
export { SHADOW_KINDS } from "./domain/shadow-lesson";
export type { ShadowKind, ShadowLesson, ShadowLessonDetail, ShadowSentence } from "./domain/shadow-lesson";
export {
  USER_AUDIO_MAX_BYTES,
  USER_AUDIO_MAX_LESSONS,
  USER_AUDIO_MAX_SECONDS,
  USER_AUDIO_MAX_SENTENCES,
  USER_AUDIO_TYPES,
  splitTranscript,
} from "./domain/user-audio";

const promptsFromTest = (test: SpeakingTest): SpeakingPrompts => ({
  id: test.id,
  name: test.name,
  parts: [
    [1, test.part1.flatMap((prompt) => prompt.questions.map((question) => question.text))],
    [
      2,
      test.part2.cue_card
        ? [test.part2.cue_card.title, ...test.part2.cue_card.bullets.map((bullet) => `You should say ${bullet}.`)]
        : test.part2.questions.map((question) => question.text),
    ],
    [3, test.part3.questions.map((question) => question.text)],
  ],
});

const speakingPrompts = async () => (await speakingTests()).map(promptsFromTest);

const portsOf = (ctx: UserContext): practice.ShadowingPorts => ({
  library: supabaseShadowingLibrary(speakingPrompts),
  userAudio: supabaseUserAudio(ctx.db),
  files: supabaseUserAudioFiles(),
  seen: supabaseStorySeenMarker(ctx.db),
  xp: { awardSentenceOnce: async (ref) => ((await awardXpOnce(ctx, "shadow_sentence", ref)) ? XP.shadow_sentence : 0) },
  userId: ctx.userId,
});

const userAudioPortsOf = (ctx: UserContext): userAudio.UserAudioPorts => ({ ...portsOf(ctx), newId: randomUUID });

export const listShadowing = (ctx: UserContext) => practice.listShadowing(portsOf(ctx));
export const listTopicsPage = (ctx: UserContext, raw: Record<string, string | undefined>) => practice.listTopicsPage(portsOf(ctx), raw);
export const getShadowing = (ctx: UserContext, id: string) => practice.getShadowing(portsOf(ctx), id);
export const scoreShadowSentence = (ctx: UserContext, id: string, index: number, said: string) =>
  practice.scoreShadowSentence(portsOf(ctx), id, index, said);
export const startUserAudioUpload = (ctx: UserContext, mimeType: string) => userAudio.startUserAudioUpload(userAudioPortsOf(ctx), mimeType);
export const addUserAudio = (ctx: UserContext, input: userAudio.NewUserAudio) => userAudio.addUserAudio(userAudioPortsOf(ctx), input);
export const deleteUserAudio = (ctx: UserContext, lessonId: string) => userAudio.deleteUserAudio(userAudioPortsOf(ctx), lessonId);
