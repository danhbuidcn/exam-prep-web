import { notFound } from "next/navigation";
import { roadNodeOf } from "@/entities/learning-road";
import { callApi, failureStatus, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import type { DictationLesson, Summary } from "../model/dictation-types";
import { DictationRunner } from "./dictation-runner";

/** The last result of this lesson, only when a done road item is reopened and no run is open. */
async function savedSummary(lesson: DictationLesson, roadNode: string | null): Promise<Summary | null> {
  if (!roadNode || lesson.attempt || !lesson.lastDoneId) return null;
  const { done } = await callApi<{ done: boolean }>("GET", `/ielts/road/items/${roadNode}/done`);
  return done ? callApi<Summary>("GET", `/ielts/dictation/attempts/${lesson.lastDoneId}/summary`) : null;
}

export async function DictationLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string; from?: string; node?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const mode = query.mode === "blanks" ? "blanks" : "full";
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [lesson, profile] = await Promise.all([
    callApi<DictationLesson>("GET", `/ielts/dictation/${id}?mode=${mode}`).catch((e: unknown) => {
      if (failureStatus(e) === 404) return null;
      throw e;
    }),
    getProfile(),
  ]);
  if (!lesson) notFound();
  const prior = await savedSummary(lesson, roadNodeOf(query));
  return (
    <DictationRunner
      key={`${id}:${mode}`}
      lesson={lesson}
      attempt={lesson.attempt}
      prior={prior}
      mode={mode}
      locale={toLocale(profile.locale)}
      roadNode={roadNodeOf(query)}
    />
  );
}
