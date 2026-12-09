import { getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";
import { GuideHome } from "./guide-home";

export async function GuideHomePage() {
  const locale = toLocale((await getProfile()).locale);
  return <GuideHome locale={locale} />;
}
