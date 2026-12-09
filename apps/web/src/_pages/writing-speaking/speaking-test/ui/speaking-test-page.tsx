import { notFound, redirect } from "next/navigation";
import { SpeakingScreen } from "@/features/writing-speaking";
import type { SpeakingTaking } from "@/features/writing-speaking";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { ROAD_HREF, roadNodeOf, withRoadNode } from "@/entities/learning-road";

export async function SpeakingTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ parts?: string; from?: string; node?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const parts = [
    ...new Set(
      (query.parts ?? "1,2,3")
        .split(",")
        .map(Number)
        .filter((n) => n >= 1 && n <= 3),
    ),
  ];
  const [{ attemptId }, profile] = await Promise.all([
    callApi<{ attemptId: string }>("POST", "/ielts/speaking/attempts", { testId: id, parts: parts.length ? parts : [1, 2, 3] }),
    getProfile(),
  ]);
  const data = await callApi<SpeakingTaking>("GET", `/ielts/speaking/attempts/${attemptId}`);
  const roadNode = roadNodeOf(query);
  if (data.attempt.status !== "recording") redirect(withRoadNode(`/ielts/feedback/speaking/${attemptId}`, roadNode));
  return (
    <SpeakingScreen
      key={attemptId}
      data={data}
      locale={toLocale(profile.locale)}
      exitHref={roadNode ? ROAD_HREF : "/ielts/mock-tests?skill=speaking"}
      roadNode={roadNode}
    />
  );
}
