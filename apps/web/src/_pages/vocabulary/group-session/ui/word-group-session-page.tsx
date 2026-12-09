import { GroupSession } from "./group-session";
import type { GroupDetail } from "@/features/vocabulary";
import { getLocale, getOr404 } from "@/shared/server";
import { roadNodeOf } from "@/entities/learning-road";
import { requireUser } from "@/shared/server";

export async function WordGroupSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string; node?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [locale, group, user] = await Promise.all([
    getLocale(),
    getOr404<GroupDetail>(`/ielts/vocab/groups/${encodeURIComponent(slug)}`),
    requireUser(),
  ]);
  return <GroupSession key={group.slug} group={group} locale={locale} roadNode={roadNodeOf(query)} userId={user.id} />;
}
