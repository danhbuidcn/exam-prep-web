import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { app } from "@exam-prep/api";
import { AppError, isErrorCode, type AttemptAnswers, type ConsentKind, type Profile, type ProfileUpdate } from "@exam-prep/shared";
import type { ListResult } from "@exam-prep/shared";
import type {
  NotificationsView,
  ProgressSummary,
  TestFacet,
  AttemptMode,
  AttemptRow,
  ErrorItem,
  ExamResult,
  ExamSeries,
  ExamState,
  HistoryItem,
  ResultDetail,
  SubmitResult,
  TestProgress,
  TestRow,
  TestSummary,
} from "@exam-prep/core";
import { userDb } from "./db-session";

export class ApiFailure extends Error {
  constructor(
    readonly status: number,
    method: string,
    path: string,
  ) {
    super(`API ${method} ${path} failed: ${status}`);
  }
}

export const failureStatus = (error: unknown) => (error instanceof AppError || error instanceof ApiFailure ? error.status : undefined);

async function throwApiFailure(response: Response, method: string, path: string): Promise<never> {
  const body = (await response.json().catch(() => null)) as { error?: { code?: string; params?: Record<string, string | number> } } | null;
  const code = body?.error?.code;
  if (code && isErrorCode(code)) throw new AppError(code, body?.error?.params ?? {});
  throw new ApiFailure(response.status, method, path);
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const { data } = await (await userDb()).auth.getSession();
  const token = data.session?.access_token;
  if (!token) redirect("/login");
  const res = await app.request(`/api/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) redirect("/login");
  if (!res.ok) await throwApiFailure(res, method, path);
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export async function callApiForm<T>(path: string, form: FormData): Promise<T> {
  const { data } = await (await userDb()).auth.getSession();
  const token = data.session?.access_token;
  if (!token) redirect("/login");
  const res = await app.request(`/api/v1${path}`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form });
  if (res.status === 401) redirect("/login");
  if (!res.ok) await throwApiFailure(res, "POST", path);
  return (await res.json()) as T;
}

export const callApi = <T>(method: string, path: string, body?: unknown) => call<T>(method, path, body);

export const getProfile = cache(() => call<Profile>("GET", "/me"));

export const updateProfile = (patch: ProfileUpdate) => call<Profile>("PATCH", "/me", patch);

export const getProgressSummary = () => call<ProgressSummary>("GET", "/me/progress");

export const getNotifications = () => call<NotificationsView>("GET", "/me/notifications");

export type ConsentState = { granted: boolean; policy_version: string; created_at: string } | null;
export type Consents = Record<ConsentKind, ConsentState>;

export const getConsents = () => call<Consents>("GET", "/me/consents");

export const addConsent = (kind: ConsentKind, granted: boolean) => call<Consents>("POST", "/me/consents", { kind, granted });

export async function getWebVersion(): Promise<string> {
  const res = await app.request("/api/v1/app-version");
  return res.ok ? ((await res.json()) as { latestVersion: string }).latestVersion : "";
}

export const getAiUsage = () => call<{ used: number; limit: number }>("GET", "/me/ai-usage");

export const saveOnboarding = (answers: unknown) => call<Profile>("POST", "/me/onboarding", answers);

export const deleteAccount = () => call<void>("DELETE", "/me");

export type TestWithProgress = TestSummary & { progress: TestProgress };

export const getIeltsTests = (skill?: string, module?: string) => {
  const query = new URLSearchParams();
  if (skill) query.set("skill", skill);
  if (module) query.set("module", module);
  return call<{ tests: TestWithProgress[] }>("GET", `/ielts/tests?${query}`);
};

export const startIeltsAttempt = (input: { testId: string; mode: AttemptMode; parts?: number[]; feedback?: "instant" | "end" }) =>
  call<AttemptRow>("POST", "/ielts/attempts", input);

export const getIeltsAttempt = (id: string) => call<AttemptRow>("GET", `/ielts/attempts/${id}`);

export const getIeltsAttemptTest = (id: string) => call<TestRow>("GET", `/ielts/attempts/${id}/test`);

export const saveIeltsAttempt = (id: string, answers: AttemptAnswers, elapsedSeconds: number) =>
  call<void>("PUT", `/ielts/attempts/${id}`, { answers, elapsedSeconds });

export const submitIeltsAttempt = (id: string, answers: AttemptAnswers, elapsedSeconds: number) =>
  call<SubmitResult>("POST", `/ielts/attempts/${id}/submit`, { answers, elapsedSeconds });

export const discardIeltsAttempt = (id: string) => call<void>("DELETE", `/ielts/attempts/${id}`);

export const getIeltsResult = (id: string) => call<ResultDetail>("GET", `/ielts/attempts/${id}/result`);

export const getIeltsHistory = () => call<{ history: HistoryItem[] }>("GET", "/ielts/attempts");

export const getIeltsErrorLog = (path = "/ielts/error-log") => call<{ items: ErrorItem[]; list: ListResult<ErrorItem> }>("GET", path);

export const setIeltsReason = (attemptId: string, questionId: string, reason: string | null) =>
  call<void>("PUT", `/ielts/attempts/${attemptId}/reason`, { questionId, reason });

export const getExamSeries = (module: string) => call<{ series: ExamSeries[] }>("GET", `/ielts/exam/series?module=${module}`);
export const getOpenExam = () =>
  call<{ open: { id: string; sectionNumber: number; sectionCount: number } | null }>("GET", "/ielts/exam/open");
export const startExamApi = (series: string, module: string) => call<AttemptRow>("POST", "/ielts/exam", { series, module });
export const getExamState = (id: string) => call<ExamState>("GET", `/ielts/exam/${id}`);
export const startExamSectionApi = (id: string) => call<AttemptRow>("POST", `/ielts/exam/${id}/section`);
export const getExamResult = (id: string) => call<ExamResult>("GET", `/ielts/exam/${id}/result`);

export const getIeltsFacets = () => call<{ facets: TestFacet[] }>("GET", "/ielts/facets");
