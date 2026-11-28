import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { PageTitle } from "@/components/ui/section-card";
import { GuideView } from "./guide-view";

export default async function GuidePage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const [profile, { s }] = await Promise.all([getProfile(), searchParams]);
  const locale = toLocale(profile.locale);
  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <Link href="/account" className="inline-flex w-fit items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeftIcon className="size-4" aria-hidden />
        {t(locale, "guideBack")}
      </Link>
      <PageTitle>{t(locale, "userGuide")}</PageTitle>
      <GuideView locale={locale} initialId={s} />
    </div>
  );
}
