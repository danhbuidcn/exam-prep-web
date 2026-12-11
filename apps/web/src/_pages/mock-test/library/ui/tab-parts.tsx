import Link from "next/link";
import { AlertTriangle, BookOpen } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { card, outlineBtn } from "@/features/writing-speaking";

export type Q = Record<string, string | undefined>;

export const fchip = (on: boolean) =>
  cn(
    "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm",
    on ? "border-primary bg-primary/10 font-medium text-primary-text" : "bg-card hover:bg-muted",
  );

export function QuotaBanner({ list, locale }: { list: { aiAvailable: boolean; quotaOk: boolean }; locale: Locale }) {
  if (list.aiAvailable && list.quotaOk) return null;
  return (
    <div role="status" className="flex items-start gap-2 rounded-2xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <span>{t(locale, list.aiAvailable ? "writingSpeaking.quotaOut" : "writingSpeaking.noKey")}</span>
    </div>
  );
}

export function Empty({ locale, href }: { locale: Locale; href: string }) {
  return (
    <div className={cn(card, "flex flex-col items-center gap-3 py-10 text-center")}>
      <BookOpen className="size-8 text-muted-foreground" aria-hidden />
      <p>{t(locale, "writingSpeaking.empty")}</p>
      <Link href={href} className={outlineBtn}>
        {t(locale, "writingSpeaking.clearFilter")}
      </Link>
    </div>
  );
}
