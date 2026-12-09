import { notFound, redirect } from "next/navigation";
import { WritingScreen } from "./writing-screen";
import type { WritingTaking } from "@/features/writing-speaking";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { roadNodeOf, withRoadNode } from "@/entities/learning-road";

export async function WritingTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ task?: string; from?: string; node?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { task } = query;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const tasks = task === "1" ? [1] : task === "2" ? [2] : [1, 2];
  const [{ attemptId }, profile] = await Promise.all([
    callApi<{ attemptId: string }>("POST", "/ielts/writing/attempts", { testId: id, tasks }),
    getProfile(),
  ]);
  const data = await callApi<WritingTaking>("GET", `/ielts/writing/attempts/${attemptId}`);
  const roadNode = roadNodeOf(query);
  if (data.attempt.status !== "draft") redirect(withRoadNode(`/ielts/feedback/writing/${attemptId}`, roadNode));
  return <WritingScreen key={attemptId} data={data} locale={toLocale(profile.locale)} roadNode={roadNode} />;
}
