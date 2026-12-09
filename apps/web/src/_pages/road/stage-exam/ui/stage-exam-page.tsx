import { redirect } from "next/navigation";
import type { RoadMapData } from "@exam-prep/core";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { ExamRunner } from "./stage-exam-runner";

export async function StageExamPage({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const { unit: raw } = await searchParams;
  const unit = Number(raw);
  const [profile, map] = await Promise.all([getProfile(), callApi<RoadMapData>("GET", "/ielts/road/map")]);
  const current = map.units.find((u) => u.state === "current" && !u.mastered);
  if (!raw && current && !map.finished) redirect(`/ielts/plan/exam?unit=${current.unit}`);
  const picked = map.units[unit - 1];
  const allowed = Number.isInteger(unit) && picked != null && picked.state === "current" && !picked.mastered && !map.finished;
  return (
    <ExamRunner
      locale={toLocale(profile.locale)}
      allowed={allowed}
      unit={
        allowed
          ? {
              no: picked.unit,
              topic: toLocale(profile.locale) === "vi" ? picked.topicVi : picked.topic,
              lastDay: picked.lastDay,
              nextUnit: map.units[picked.unit]?.unit ?? null,
              questions: map.exam.questions,
              minutes: map.exam.minutes,
            }
          : null
      }
    />
  );
}
