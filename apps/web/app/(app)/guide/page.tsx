import { getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";
import { GuideHome } from "@/components/guide/home";

export default async function GuidePage() {
  const locale = toLocale((await getProfile()).locale);
  return <GuideHome locale={locale} />;
}
