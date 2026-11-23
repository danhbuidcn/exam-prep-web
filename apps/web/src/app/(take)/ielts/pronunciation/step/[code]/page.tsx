import { notFound, redirect } from "next/navigation";
import type { PronStepView } from "@exam-prep/core";
import { PRON_HREF } from "@/components/pronunciation/helpers";
import { PronLesson } from "@/components/pronunciation/lesson";
import { ROAD_HREF, roadNodeOf, withRoadNode } from "@/components/road/road-node";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

const STEP = /^s[0-7]-([1-9]|10)$/;

/**
 * F8 lesson: rule cards → exercises → result. `next` = the learner's current step (the road's "Phát âm: bước tiếp theo"
 * item links here with `?from=road&node=…`). A locked step leads back to the path.
 */
export default async function PronStepPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ from?: string; node?: string }> }) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const roadNode = roadNodeOf(query);
  if (code === "next") {
    const { code: next } = await callApi<{ code: string | null }>("GET", "/ielts/pronunciation/next");
    redirect(next ? withRoadNode(`${PRON_HREF}/step/${next}`, roadNode) : roadNode ? ROAD_HREF : PRON_HREF);
  }
  if (!STEP.test(code)) notFound();
  const [step, profile] = await Promise.all([
    callApi<PronStepView>("GET", `/ielts/pronunciation/steps/${code}`).catch((e: unknown) => {
      if (e instanceof Error && / 404$/.test(e.message)) return null;
      throw e;
    }),
    getProfile(),
  ]);
  if (!step) notFound();
  if (step.state === "locked") redirect(PRON_HREF);
  return <PronLesson key={code} step={step} locale={toLocale(profile.locale)} roadNode={roadNode} />;
}
