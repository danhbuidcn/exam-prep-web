import { FeedbackListView } from "./feedback-list";
import type { SearchParams } from "@/shared/lib";
import { getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function FeedbackPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const profile = await getProfile();
  return <FeedbackListView locale={toLocale(profile.locale)} query={query} />;
}
