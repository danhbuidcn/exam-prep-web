import { FeedbackListView } from "@/components/ws/feedback-views";
import { getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

/** F8: every graded Writing/Speaking piece (`?skill=writing|speaking`, `?page=`). */
export default async function FeedbackPage({ searchParams }: { searchParams: Promise<{ skill?: string; page?: string }> }) {
  const query = await searchParams;
  const profile = await getProfile();
  const skill = query.skill === "writing" || query.skill === "speaking" ? query.skill : undefined;
  return <FeedbackListView locale={toLocale(profile.locale)} skill={skill} page={Math.max(1, Number(query.page) || 1)} />;
}
