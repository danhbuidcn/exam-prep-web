import { NotFoundView } from "@/shared/ui";
import { getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export default async function AppNotFound() {
  const locale = await getProfile().then(
    (p) => toLocale(p.locale),
    () => "vi" as const,
  );
  return <NotFoundView locale={locale} href="/ielts/plan" />;
}
