import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { WritingTools } from "./writing-tools";

/** F6: grade a pasted Writing Task 2 essay, or write a sample answer for a prompt. */
export default async function WritingToolsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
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
