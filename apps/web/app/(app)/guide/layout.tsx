import { getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { GuideNav } from "@/_pages/account/guide";

export default async function GuideLayout({ children }: { children: React.ReactNode }) {
  const locale = toLocale((await getProfile()).locale);
  return (
    <div className="grid gap-4 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8">
      <GuideNav locale={locale} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
