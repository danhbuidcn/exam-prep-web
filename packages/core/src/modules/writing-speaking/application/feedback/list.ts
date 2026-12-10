import { listOf, type ListSpec } from "@exam-prep/shared";
import { grammarTopicFor } from "../../domain/grammar-map";
import { writingTestBand } from "../../domain/text";
import { speakingTests, writingTests } from "../prompts";
import { aiReady, type FeedbackPorts } from "./feedback-ports";

const HISTORY_LIMIT = 1000;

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

export async function listFeedback(ports: FeedbackPorts, raw: Record<string, string | undefined> = {}) {
  const quotaBlocked = !(await aiReady(ports));
  const items: FeedbackListItem[] = [];

  {
    const tests = new Map((await writingTests(ports.prompts)).map((t) => [t.id, t.name]));
    const rows = await ports.feedbacks.writingHistory(HISTORY_LIMIT);
    const jobs = await ports.jobs.read(
      rows.flatMap((r) => r.writing_submissions.map((s) => s.ai_job_id).filter((x): x is string => Boolean(x))),
    );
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
    const rows = await ports.feedbacks.speakingHistory(HISTORY_LIMIT);
    const jobs = await ports.jobs.read(rows.map((r) => r.ai_job_id).filter((x): x is string => Boolean(x)));
    const names = new Map((await speakingTests(ports.prompts)).map((t) => [t.id, t.name]));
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

export async function listWsMistakes(ports: FeedbackPorts, raw: Record<string, string | undefined> = {}) {
  const rows = await ports.feedbacks.mistakes();
  const list = listOf(
    rows.map((r) => ({ ...r, grammarTopic: grammarTopicFor(r.type) })),
    raw,
    WS_MISTAKES_LIST,
  );
  return { ...list, types: rows.length, fixes: rows.reduce((a, r) => a + r.count, 0) };
}
