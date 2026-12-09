import { getLocale, getOr404 } from "@/shared/server";
import type { RootDetail } from "@/features/vocabulary";
import { RootOverview } from "./root-overview";

export async function WordRootPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [locale, root] = await Promise.all([getLocale(), getOr404<RootDetail>(`/ielts/vocab/roots/${encodeURIComponent(slug)}`)]);
  return <RootOverview root={root} locale={locale} />;
}
