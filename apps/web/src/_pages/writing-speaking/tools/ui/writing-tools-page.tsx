import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getProfile } from "@/shared/server";
import { t, toLocale } from "@exam-prep/i18n";
import { WritingTools } from "./writing-tools";

export async function WritingToolsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const locale = toLocale((await getProfile()).locale);
  const tab = (await searchParams).tab === "sample" ? "sample" : "grade";
  return (
    <div className="space-y-5">
      <Link href="/ielts/tools" className="inline-flex items-center gap-1 text-sm text-muted-foreground">
        <ChevronLeft className="size-4" aria-hidden />
        {t(locale, "toolsTitle")}
      </Link>
      <h1 className="text-2xl font-bold">{t(locale, "s6.tools.wPaste")}</h1>
      <WritingTools locale={locale} initialTab={tab} />
    </div>
  );
}
