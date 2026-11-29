import { FeedbackListView } from "@/components/ws/feedback-views";
import type { SearchParams } from "@/components/list/server";
import { getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

/** F8: every graded Writing/Speaking piece (L15: `?q=`, `?skill=writing|speaking`, `?page=`). */
export default async function FeedbackPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const profile = await getProfile();
  return <FeedbackListView locale={toLocale(profile.locale)} query={query} />;
}
