import { DEFAULT_TIMEZONE } from "@exam-prep/shared";

export type GradeState = "grading" | "quota" | "nokey" | "failed" | "done";
export type JobInfo = {
  id: string;
  status: "pending" | "running" | "done" | "failed";
  result: unknown;
  last_error: string | null;
  next_run_at: string;
};

export const today = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: DEFAULT_TIMEZONE }).format(now);

export function failReason(lastError: string | null): string {
  if (!lastError) return "unknown";
  if (lastError.startsWith("invalid_json")) return "invalid_json";
  if (lastError.startsWith("network")) return "network";
  if (lastError.startsWith("Missing GEMINI")) return "config";
  return "unknown";
}
