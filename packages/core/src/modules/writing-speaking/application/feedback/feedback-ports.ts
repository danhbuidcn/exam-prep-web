import { AppError } from "@exam-prep/shared";
import type { FeedbackStore, RewriteAi } from "../../domain/feedback-history";
import type { PromptCatalog } from "../../domain/prompts";
import type { FeedbackRow } from "../../domain/rewrite-cards";
import type { GradingJobs } from "../../domain/ws-repository";

export type RewriteXp = { awardOnce(kind: "rewrite_spoken" | "rewrite_fixed", ref: string): Promise<boolean> };

export type FeedbackPorts = {
  feedbacks: FeedbackStore;
  prompts: PromptCatalog;
  jobs: GradingJobs;
  ai: RewriteAi;
  xp: RewriteXp;
  userId: string;
};

export async function readFeedback(ports: FeedbackPorts, id: string): Promise<FeedbackRow> {
  const feedback = await ports.feedbacks.find(id);
  if (!feedback) throw new AppError("feedback_not_found");
  return feedback;
}

export async function aiReady(ports: FeedbackPorts): Promise<boolean> {
  return (await ports.jobs.aiAvailable(ports.userId)) && (await ports.jobs.quotaOk(ports.userId));
}
