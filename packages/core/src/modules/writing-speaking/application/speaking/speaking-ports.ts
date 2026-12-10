import { AppError } from "@exam-prep/shared";
import { testPrompts, type PromptCatalog, type SpeakingPrompt } from "../../domain/prompts";
import type { AnswerRow, AudioStorage, SpeakingAttemptRow, SpeakingStore } from "../../domain/speaking-attempt";
import type { Transcriber } from "../../domain/transcriber";
import type { FeedbackLedger, GradingJobs } from "../../domain/ws-repository";
import { speakingTest } from "../prompts";

export type SpeakingXp = { awardSubmitOnce(ref: string): Promise<boolean> };

export type SpeakingPorts = {
  speaking: SpeakingStore;
  audio: AudioStorage;
  transcriber: () => Transcriber | null;
  prompts: PromptCatalog;
  jobs: GradingJobs;
  feedback: FeedbackLedger;
  xp: SpeakingXp;
  userId: string;
  now: () => Date;
};

export async function readAttempt(ports: SpeakingPorts, id: string): Promise<{ attempt: SpeakingAttemptRow; answers: AnswerRow[] }> {
  const attempt = await ports.speaking.findAttempt(id);
  if (!attempt) throw new AppError("speaking_attempt_not_found");
  return { attempt, answers: await ports.speaking.answers(id) };
}

export async function promptsOf(ports: SpeakingPorts, attempt: SpeakingAttemptRow): Promise<SpeakingPrompt[]> {
  if (attempt.kind === "test") return testPrompts(await speakingTest(ports.prompts, attempt.test_ref!));
  const { speaking } = await ports.prompts.load();
  const prompt = speaking.find((x) => x.id === attempt.prompt_ref);
  if (!prompt) throw new AppError("prompt_not_found");
  return [prompt];
}

export async function attemptName(ports: SpeakingPorts, attempt: SpeakingAttemptRow): Promise<string> {
  return attempt.kind === "test" ? (await speakingTest(ports.prompts, attempt.test_ref!)).name : (attempt.topic ?? "Impromptu");
}
