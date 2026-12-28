import { notFound, redirect } from "next/navigation";
import type { PronResult, PronStepView } from "@exam-prep/core";
import { PRON_HREF } from "@/features/pronunciation";
import { PronLesson } from "./pronunciation-lesson";
import { ROAD_HREF, roadNodeOf, withRoadNode } from "@/entities/learning-road";
import { callApi, failureStatus, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

const STEP = /^s[0-7]-([1-9]|10)$/;

/** The last result of a passed step, only when a done road item is reopened: showing it marks the item done. */
async function savedResult(code: string, roadNode: string | null): Promise<PronResult | null> {
  if (!roadNode) return null;
  const { done } = await callApi<{ done: boolean }>("GET", `/ielts/road/items/${roadNode}/done`);
  return done ? callApi<PronResult | null>("GET", `/ielts/pronunciation/steps/${code}/result`) : null;
}

export async function PronunciationStepPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ from?: string; node?: string }>;
}) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const roadNode = roadNodeOf(query);
  if (code === "next") {
    const { code: next } = await callApi<{ code: string | null }>("GET", "/ielts/pronunciation/next");
    redirect(next ? withRoadNode(`${PRON_HREF}/step/${next}`, roadNode) : roadNode ? ROAD_HREF : PRON_HREF);
  }
  if (!STEP.test(code)) notFound();
  const [step, prior, profile] = await Promise.all([
    callApi<PronStepView>("GET", `/ielts/pronunciation/steps/${code}`).catch((e: unknown) => {
      if (failureStatus(e) === 404) return null;
      throw e;
    }),
    savedResult(code, roadNode),
    getProfile(),
  ]);
  if (!step) notFound();
  return <PronLesson key={code} step={step} locale={toLocale(profile.locale)} roadNode={roadNode} prior={prior} />;
}
