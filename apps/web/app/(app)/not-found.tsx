import { NotFoundView } from "@/components/shell/not-found-view";
import { getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";

export default async function AppNotFound() {
  const locale = await getProfile().then((p) => toLocale(p.locale), () => "vi" as const);
  return <NotFoundView locale={locale} href="/ielts/plan" />;
}
