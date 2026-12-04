import { redirect } from "next/navigation";
import type { RoadMapData } from "@exam-prep/core";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { ExamRunner } from "./exam-runner";

export const dynamic = "force-dynamic";

/** "Thi vượt chặng" (Q35): only the unit being learned can be skipped. */
export default async function ExamPage({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const { unit: raw } = await searchParams;
  const unit = Number(raw);
  const [profile, map] = await Promise.all([getProfile(), callApi<RoadMapData>("GET", "/ielts/road/map")]);
  // No unit in the URL: open the exam of the unit being learned rather than a "not allowed" page.
  const current = map.units.find((u) => u.state === "current" && !u.mastered);
  if (!raw && current && !map.finished) redirect(`/ielts/plan/exam?unit=${current.unit}`);
  const picked = map.units[unit - 1];
  const allowed = Number.isInteger(unit) && picked != null && picked.state === "current" && !picked.mastered && !map.finished;
  return (
    <ExamRunner
      locale={toLocale(profile.locale)}
      allowed={allowed}
      unit={allowed ? { no: picked.unit, topic: toLocale(profile.locale) === "vi" ? picked.topicVi : picked.topic, lastDay: picked.lastDay, nextUnit: map.units[picked.unit]?.unit ?? null, questions: map.exam.questions, minutes: map.exam.minutes } : null}
    />
  );
}
