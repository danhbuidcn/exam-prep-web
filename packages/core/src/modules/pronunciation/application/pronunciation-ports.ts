import { AppError } from "@exam-prep/shared";
import type { Content } from "../domain/pronunciation-content";
import type {
  PronunciationAttempts,
  PronunciationContent,
  PronunciationMistakes,
  PronunciationProgress,
  Speech,
} from "../domain/pronunciation-repository";
import type { Step } from "../domain/pronunciation-types";

export type PronunciationPorts = {
  content: PronunciationContent;
  progress: PronunciationProgress;
  mistakes: PronunciationMistakes;
  attempts: PronunciationAttempts;
  speech: Speech;
  userId: string;
  now: () => Date;
};

export async function stepOrThrow(ports: PronunciationPorts, code: string): Promise<{ content: Content; step: Step }> {
  const content = await ports.content.content();
  const step = content.byCode.get(code);
  if (!step) throw new AppError("pronunciation_step_not_found");
  return { content, step };
}
