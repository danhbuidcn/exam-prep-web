import { AppError } from "@exam-prep/shared";
import { check } from "../../platform/database/check-result";
import { contentDb } from "../../platform/database/content-client";
import type { UserContext } from "../../platform/user-context";
import { TOPIC_STEPS, continueTarget, statusOf, type LessonStatus, type ProgressRow, type TopicStep } from "./progress";

export { TOPIC_STEPS } from "./progress";
export type { LessonStatus, TopicStep } from "./progress";

const SOURCE = "daily-topic";
const LESSONS = [0, 1, 2];

type Outline = Record<string, string | null>;
type TopicRow = { id: string; title: string; title_vi: string | null; cefr: string | null; topic: string | null } & Outline;

export type TopicLessonOutline = { title: string; titleVi: string; minutes: number; status: LessonStatus };
export type TopicSummary = {
  id: string;
  title: string;
  titleVi: string | null;
  cefr: string;
  group: string;
  lessons: TopicLessonOutline[];
};
export type TopicList = { items: TopicSummary[]; resume: { id: string; lesson: number; step: TopicStep } | null };

const publicAudioUrl = (path: string | null | undefined) =>
  path ? contentDb().storage.from("audio").getPublicUrl(path).data.publicUrl : null;

const progressOf = async (ctx: UserContext, id?: string) => {
  const query = ctx.db
    .from("topic_lesson_progress")
    .select("item_id, lesson_index, step, answers, completed_at, updated_at")
    .eq("user_id", ctx.userId);
  return check(await (id ? query.eq("item_id", id) : query)) as ProgressRow[];
};

// The list reads only the 3 lesson titles with jsonb paths: the full lessons are ~35 KB per topic.
const OUTLINE: string = LESSONS.flatMap((n) => [
  `t${n}:lessons->${n}->>title`,
  `v${n}:lessons->${n}->>title_vi`,
  `m${n}:lessons->${n}->>est_minutes`,
]).join(", ");

export async function listTopics(ctx: UserContext): Promise<TopicList> {
  const [rows, progress] = await Promise.all([
    contentDb()
      .from("dictation_items")
      .select("id, title, title_vi, cefr, topic," + OUTLINE)
      .eq("program", "ielts")
      .eq("source", SOURCE)
      .is("archived_at", null)
      .not("lessons", "is", null)
      .order("sort_order")
      .then((result) => check(result) as unknown as TopicRow[]),
    progressOf(ctx),
  ]);
  const byKey = new Map(progress.map((row) => [`${row.item_id}:${row.lesson_index}`, row]));
  const items = rows.map((row) => ({
    id: row.id,
    title: row.title,
    titleVi: row.title_vi,
    cefr: row.cefr ?? "A2",
    group: row.topic ?? "",
    lessons: LESSONS.map((n) => ({
      title: row[`t${n}`] ?? "",
      titleVi: row[`v${n}`] ?? "",
      minutes: Number(row[`m${n}`] ?? 0),
      status: statusOf(byKey.get(`${row.id}:${n}`)),
    })),
  }));
  return {
    items,
    resume: continueTarget(
      items.map((item) => item.id),
      progress,
    ),
  };
}

type Phrase = { text: string; vi: string; audio_path?: string | null; [key: string]: unknown };
type RawLesson = { phrases?: Phrase[]; sentences: Phrase[]; [key: string]: unknown };

const withUrl = <T extends Phrase>(items: T[] | undefined) =>
  items?.map(({ audio_path, ...rest }) => ({ ...rest, audioUrl: publicAudioUrl(audio_path) }));

export async function getTopic(ctx: UserContext, id: string) {
  const [row] = check<(TopicRow & { goals: string[] | null; lessons: RawLesson[] })[]>(
    await contentDb()
      .from("dictation_items")
      .select("id, title, title_vi, cefr, topic, goals, lessons")
      .eq("id", id)
      .eq("source", SOURCE)
      .is("archived_at", null)
      .order("version", { ascending: false })
      .limit(1),
  );
  if (!row?.lessons) throw new AppError("topic_not_found");
  const progress = await progressOf(ctx, id);
  return {
    id: row.id,
    title: row.title,
    titleVi: row.title_vi,
    cefr: row.cefr ?? "A2",
    group: row.topic ?? "",
    goals: row.goals ?? [],
    lessons: row.lessons.map((lesson, n) => {
      const saved = progress.find((p) => p.lesson_index === n);
      return {
        ...lesson,
        phrases: withUrl(lesson.phrases),
        sentences: withUrl(lesson.sentences),
        status: statusOf(saved),
        step: saved?.step ?? "learn",
        answers: saved?.answers ?? [],
      };
    }),
  };
}

export type LessonProgressInput = { step: TopicStep; answers: (number | null)[]; completed: boolean };

export async function saveLessonProgress(ctx: UserContext, id: string, lesson: number, input: LessonProgressInput) {
  if (!LESSONS.includes(lesson) || !TOPIC_STEPS.includes(input.step)) throw new AppError("topic_lesson_not_found");
  const now = new Date().toISOString();
  // Keep the first completion time: re-doing a finished lesson does not reopen it.
  const [old] = (await progressOf(ctx, id)).filter((row) => row.lesson_index === lesson);
  check(
    await ctx.db.from("topic_lesson_progress").upsert(
      {
        user_id: ctx.userId,
        item_id: id,
        lesson_index: lesson,
        step: input.step,
        answers: input.answers,
        completed_at: old?.completed_at ?? (input.completed ? now : null),
        updated_at: now,
      },
      { onConflict: "user_id,item_id,lesson_index" },
    ),
  );
  return { ok: true };
}
