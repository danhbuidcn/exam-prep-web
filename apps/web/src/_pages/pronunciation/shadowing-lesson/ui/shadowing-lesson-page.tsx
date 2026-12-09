import { notFound } from "next/navigation";
import type { ShadowLessonDetail } from "@exam-prep/core";
import { ShadowingPlayer } from "@/components/shadowing/player";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@exam-prep/i18n";

type Lesson = ShadowLessonDetail & { prev: string | null; next: string | null };

export async function ShadowingLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ kind?: string; level?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!/^(dc|sp|us)-[0-9a-zA-Z-]{1,80}$/.test(id)) notFound();
  const [lesson, profile] = await Promise.all([callApi<Lesson>("GET", `/ielts/shadowing/${id}`).catch(() => null), getProfile()]);
  if (!lesson) notFound();
  const back = new URLSearchParams(
    Object.entries({ kind: query.kind, level: query.level }).filter(([, v]) => v && /^[a-zA-Z0-9_]{1,20}$/.test(v)) as [string, string][],
  ).toString();
  return <ShadowingPlayer lesson={lesson} locale={toLocale(profile.locale)} backHref={`/ielts/shadowing${back ? `?${back}` : ""}`} />;
}
