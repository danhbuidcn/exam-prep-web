import { AppError } from "@exam-prep/shared";
import type { PromptCatalog } from "../../domain/prompts";
import type { AttemptRow, SubmissionRow, WritingStore } from "../../domain/writing-attempt";
import type { FeedbackLedger, GradingJobs } from "../../domain/ws-repository";

export type WritingXp = { awardSubmitOnce(ref: string): Promise<boolean> };

export type WritingPorts = {
  writing: WritingStore;
  prompts: PromptCatalog;
  jobs: GradingJobs;
  feedback: FeedbackLedger;
  xp: WritingXp;
  userId: string;
  now: () => Date;
};

export async function readAttempt(ports: WritingPorts, id: string): Promise<{ attempt: AttemptRow; subs: SubmissionRow[] }> {
  const attempt = await ports.writing.findAttempt(id);
  if (!attempt) throw new AppError("writing_attempt_not_found");
  return { attempt, subs: await ports.writing.submissions(id) };
}
