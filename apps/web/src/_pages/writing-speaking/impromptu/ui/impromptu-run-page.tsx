import { notFound, redirect } from "next/navigation";
import { ImpromptuRun } from "./impromptu-run";
import type { SpeakingTaking } from "@/features/writing-speaking";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function ImpromptuRunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [data, profile] = await Promise.all([callApi<SpeakingTaking>("GET", `/ielts/speaking/attempts/${id}`), getProfile()]);
  if (data.attempt.kind !== "impromptu") notFound();
  if (data.attempt.status !== "recording") redirect(`/ielts/feedback/speaking/${id}`);
  return <ImpromptuRun data={data} locale={toLocale(profile.locale)} />;
}
