import type { ExamPlan } from "@exam-prep/core";
import { ExamRoom } from "@/components/ws/exam-room";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { ROAD_HREF, roadNodeOf } from "@/components/road/road-node";

/** `/ielts/speaking/exam?mode=quick|full[&testId]`: the AI examiner room (Q38). The quick round is what the daily road item opens. */
export default async function SpeakingExamPage({ searchParams }: { searchParams: Promise<{ mode?: string; testId?: string; from?: string; node?: string }> }) {
  const query = await searchParams;
  const mode = query.mode === "full" ? "full" : "quick";
  const id = query.testId && /^[0-9a-f-]{36}$/i.test(query.testId) ? `&testId=${query.testId}` : "";
  const [plan, profile] = await Promise.all([callApi<ExamPlan>("GET", `/ielts/speaking/exam/start?mode=${mode}${id}`), getProfile()]);
  const roadNode = roadNodeOf(query);
  return <ExamRoom plan={plan} locale={toLocale(profile.locale)} exitHref={roadNode ? ROAD_HREF : "/ielts/mock-tests?skill=speaking"} roadNode={roadNode} />;
}
