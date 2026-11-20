import { GroupSession } from "@/components/vocab/group-session";
import type { GroupDetail } from "@/components/vocab/group-types";
import { getLocale, getOr404 } from "@/components/grammar/server";
import { roadNodeOf } from "@/components/road/road-node";

/** F9 word-group session: the server sends the whole group once, the browser runs the steps and saves the result at the end. */
export default async function GroupPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ from?: string; node?: string }> }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [locale, group] = await Promise.all([getLocale(), getOr404<GroupDetail>(`/ielts/vocab/groups/${encodeURIComponent(slug)}`)]);
  return <GroupSession key={group.slug} group={group} locale={locale} roadNode={roadNodeOf(query)} />;
}
