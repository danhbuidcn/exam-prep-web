import Link from "next/link";
import { AlertTriangle, ArrowRight, Gauge } from "lucide-react";
import { btnOutline, btnPrimary, card } from "@/entities/study-plan";
import { getProfile } from "@/shared/server";
import { t, toLocale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

export async function DiagnosticPage() {
  const locale = toLocale((await getProfile()).locale);
  return (
    <div className="mx-auto max-w-xl">
      <section className={cn(card, "space-y-4 p-5 md:p-8")} data-testid="placement-intro">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary-text">
          <Gauge className="size-6" aria-hidden />
        </span>
        <h1 className="text-2xl font-semibold">{t(locale, "diagnostic.title")}</h1>
        <p className="font-medium text-primary-text">{t(locale, "diagnostic.lead")}</p>
        <p className="text-sm text-muted-foreground">{t(locale, "diagnostic.steps")}</p>
        <p className="flex items-start gap-2 rounded-xl bg-warning/15 p-3 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          {t(locale, "diagnostic.warn")}
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Link href="/ielts/diagnostic/run" className={btnPrimary}>
            {t(locale, "diagnostic.start")}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link href="/settings" className={btnOutline}>
            {t(locale, "diagnostic.selfReport")}
          </Link>
        </div>
      </section>
    </div>
  );
}
