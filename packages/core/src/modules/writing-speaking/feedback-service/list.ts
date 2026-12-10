import { listOf, type ListSpec } from "@exam-prep/shared";
import { quotaStatus } from "../../../platform/ai/ai-budget";
import { aiAvailable } from "../../../platform/ai/ai-jobs";
import type { UserContext } from "../../../platform/user-context";
import { grammarTopicFor } from "../domain/grammar-map";
import { check, readJobs, today } from "../jobs-state";
import { speakingTests, writingTests } from "../prompts-repo";
import { writingTestBand } from "../domain/text";

export type FeedbackListItem = {
  skill: "writing" | "speaking";
  id: string;
  title: string;
  scope: "full" | "task" | "parts" | "impromptu";
  tasks: number[];
  createdAt: string;
  band: number | null;
  status: "graded" | "grading" | "quota" | "waiting_whisper" | "failed" | "too_short" | "none";
};

export const FEEDBACK_LIST: ListSpec<FeedbackListItem> = {
  mode: "page",
  size: 10,
  text: (item) => item.title,
  filters: { skill: (item) => item.skill },
};

export async function listFeedback(ctx: UserContext, raw: Record<string, string | undefined> = {}) {
  const take = 1000;
  const quotaBlocked = !aiAvailable() || (await quotaStatus(today(), ctx.userId)) !== "ok";
  const items: FeedbackListItem[] = [];

  {
    const tests = new Map((await writingTests()).map((t) => [t.id, t.name]));
    const rows = check<
      {
        id: string;
        test_ref: string;
        scope: "full" | "task";
        tasks: number[];
        submitted_at: string;
        writing_submissions: { id: string; task: number; status: string; ai_job_id: string | null; feedback: { overall: number }[] }[];
      }[]
    >(
      (await ctx.db
        .from("writing_attempts")
        .select("id, test_ref, scope, tasks, submitted_at, writing_submissions(id, task, status, ai_job_id, feedback(overall))")
        .eq("status", "submitted")
        .order("submitted_at", { ascending: false })
        .limit(take)) as never,
    );
    const jobs = await readJobs(rows.flatMap((r) => r.writing_submissions.map((s) => s.ai_job_id).filter((x): x is string => Boolean(x))));
    for (const r of rows) {
      const subs = r.writing_submissions;
      const bands = new Map(subs.filter((s) => s.feedback?.[0]).map((s) => [s.task, Number(s.feedback[0].overall)]));
      const band =
        r.scope === "full"
          ? bands.has(1) && bands.has(2)
            ? writingTestBand(bands.get(1)!, bands.get(2)!)
            : null
          : (bands.get(r.tasks[0]) ?? null);
      const statuses = subs.map((s) => s.status);
      const failed = subs.some((s) => s.status === "failed" || (s.ai_job_id && jobs.get(s.ai_job_id)?.status === "failed"));
      const status: FeedbackListItem["status"] =
        band !== null || (statuses.includes("graded") && !statuses.includes("grading"))
          ? "graded"
          : failed
            ? "failed"
            : statuses.includes("grading")
              ? quotaBlocked
                ? "quota"
                : "grading"
              : statuses.includes("too_short")
                ? "too_short"
                : "none";
      items.push({
        skill: "writing",
        id: r.id,
        title: tests.get(r.test_ref) ?? "Writing",
        scope: r.scope,
        tasks: r.tasks,
        createdAt: r.submitted_at,
        band: band ?? (bands.size ? [...bands.values()][0] : null),
        status,
      });
    }
  }

  {
    const rows = check<
      {
        id: string;
        kind: string;
        topic: string | null;
        parts: number[];
        submitted_at: string;
        ai_job_id: string | null;
        test_ref: string | null;
        feedback: { overall: number }[];
        speaking_submissions: { status: string }[];
      }[]
    >(
      (await ctx.db
        .from("speaking_attempts")
        .select("id, kind, topic, parts, submitted_at, ai_job_id, test_ref, feedback(overall), speaking_submissions(status)")
        .eq("status", "submitted")
        .order("submitted_at", { ascending: false })
        .limit(take)) as never,
    );
    const jobs = await readJobs(rows.map((r) => r.ai_job_id).filter((x): x is string => Boolean(x)));
    const names = new Map((await speakingTests()).map((t) => [t.id, t.name]));
    for (const r of rows) {
      const band = r.feedback?.[0] ? Number(r.feedback[0].overall) : null;
      const answers = r.speaking_submissions.map((s) => s.status);
      const job = r.ai_job_id ? jobs.get(r.ai_job_id) : undefined;
      const status: FeedbackListItem["status"] =
        band !== null
          ? "graded"
          : answers.includes("waiting_whisper")
            ? "waiting_whisper"
            : !answers.includes("transcribed")
              ? "none"
              : job?.status === "failed"
                ? "failed"
                : quotaBlocked
                  ? "quota"
                  : "grading";
      items.push({
        skill: "speaking",
        id: r.id,
        title: r.kind === "impromptu" ? (r.topic ?? "Impromptu") : (names.get(r.test_ref ?? "") ?? "Speaking"),
        scope: r.kind === "impromptu" ? "impromptu" : r.parts.length === 3 ? "full" : "parts",
        tasks: r.parts,
        createdAt: r.submitted_at,
        band,
        status,
      });
    }
  }
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || (a.id < b.id ? -1 : 1));
  return listOf(items, raw, FEEDBACK_LIST);
}

export const WS_MISTAKES_LIST: ListSpec<{ type: string; skill: "writing" | "speaking" }> = {
  mode: "page",
  size: 10,
  text: (item) => item.type,
  filters: { skill: (item) => item.skill },
};

export async function listWsMistakes(ctx: UserContext, raw: Record<string, string | undefined> = {}) {
  const rows = check<
    {
      id: string;
      skill: "writing" | "speaking";
      criterion: string;
      type: string;
      count: number;
      last_seen_at: string;
      last_quote: string | null;
      last_fix: string | null;
    }[]
  >(
    await ctx.db
      .from("writing_speaking_mistakes")
      .select("id, skill, criterion, type, count, last_seen_at, last_quote, last_fix")
      .order("count", { ascending: false })
      .order("last_seen_at", { ascending: false }),
  );
  const list = listOf(
    rows.map((r) => ({ ...r, grammarTopic: grammarTopicFor(r.type) })),
    raw,
    WS_MISTAKES_LIST,
  );
  return { ...list, types: rows.length, fixes: rows.reduce((a, r) => a + r.count, 0) };
}
