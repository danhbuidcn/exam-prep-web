import type { GradeState, JobInfo } from "../domain/grading-jobs";
import type { GradingJobs } from "../domain/ws-repository";

export async function waitingState(jobs: GradingJobs, userId: string, job: JobInfo | undefined): Promise<GradeState> {
  if (!job) return "failed";
  if (job.status === "done") return "grading";
  if (job.status === "failed") return "failed";
  if (!(await jobs.aiAvailable(userId))) return "nokey";
  if (job.last_error === "quota" || !(await jobs.quotaOk(userId))) return "quota";
  return "grading";
}

export async function aiQuota(jobs: GradingJobs, userId: string): Promise<{ aiAvailable: boolean; quotaOk: boolean }> {
  return { aiAvailable: await jobs.aiAvailable(userId), quotaOk: await jobs.quotaOk(userId) };
}
