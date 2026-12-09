import "@/entities/learning-road/ui/road.css";
import { notFound } from "next/navigation";
import type { MilestoneView } from "@exam-prep/core";
import { BlockError, settle } from "@/entities/study-plan";
import { MilestoneScreen } from "./milestone-screen";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function MilestonePage({ params }: { params: Promise<{ m: string }> }) {
  const { m } = await params;
  if (!/^[1-4]$/.test(m)) notFound();
  const [profile, view] = await Promise.all([getProfile(), settle(callApi<MilestoneView>("GET", `/ielts/road/milestones/${m}`))]);
  const locale = toLocale(profile.locale);
  if (!view) return <BlockError locale={locale} href={`/ielts/plan/milestone/${m}`} />;
  return <MilestoneScreen view={view} locale={locale} />;
}
