import { getLocale, getOr404 } from "@/components/grammar/server";
import type { RootDetail } from "@/components/vocab/group-types";
import { RootOverview } from "@/components/vocab/root-overview";

export default async function RootPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [locale, root] = await Promise.all([getLocale(), getOr404<RootDetail>(`/ielts/vocab/roots/${encodeURIComponent(slug)}`)]);
  return <RootOverview root={root} locale={locale} />;
}
