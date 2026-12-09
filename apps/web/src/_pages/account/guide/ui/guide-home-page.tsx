import { getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { GuideHome } from "./guide-home";

export async function GuideHomePage() {
  const locale = toLocale((await getProfile()).locale);
  return <GuideHome locale={locale} />;
}
