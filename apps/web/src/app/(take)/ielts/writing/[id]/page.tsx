import { notFound, redirect } from "next/navigation";
import { WritingScreen } from "@/components/ws/writing-screen";
import type { WritingTaking } from "@/components/ws/types";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

/** F2: `/ielts/writing/[testId]` = whole test, `?task=1|2` = one task. Opening resumes the open draft. */
export default async function WritingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ task?: string }> }) {
  const { id } = await params;
  const { task } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const tasks = task === "1" ? [1] : task === "2" ? [2] : [1, 2];
  const [{ attemptId }, profile] = await Promise.all([callApi<{ attemptId: string }>("POST", "/ielts/writing/attempts", { testId: id, tasks }), getProfile()]);
  const data = await callApi<WritingTaking>("GET", `/ielts/writing/attempts/${attemptId}`);
  if (data.attempt.status !== "draft") redirect(`/ielts/feedback/writing/${attemptId}`);
  return <WritingScreen key={attemptId} data={data} locale={toLocale(profile.locale)} />;
}
