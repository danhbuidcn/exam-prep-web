import "@/components/road/road.css";
import { notFound } from "next/navigation";
import type { MilestoneView } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { MilestoneScreen } from "@/components/road/milestone-screen";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** F11 Kiểm tra mốc: the 3 conditions, "Làm đề Chế độ thi", grading, and the result (pass → next milestone, miss → retry unit). */
export default async function MilestonePage({ params }: { params: Promise<{ m: string }> }) {
  const { m } = await params;
  if (!/^[1-4]$/.test(m)) notFound();
  const [profile, view] = await Promise.all([getProfile(), settle(callApi<MilestoneView>("GET", `/ielts/road/milestones/${m}`))]);
  const locale = toLocale(profile.locale);
  if (!view) return <BlockError locale={locale} href={`/ielts/plan/milestone/${m}`} />;
  return <MilestoneScreen view={view} locale={locale} />;
}
