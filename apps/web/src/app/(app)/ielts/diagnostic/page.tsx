import Link from "next/link";
import { AlertTriangle, ArrowRight, Gauge } from "lucide-react";
import { btnOutline, btnPrimary, card } from "@/components/plan/shared";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** F2 intro: what the placement check is, then start it (the run screen is full screen). */
export default async function PlacementIntroPage() {
  const locale = toLocale((await getProfile()).locale);
  return (
    <div className="mx-auto max-w-xl">
      <section className={cn(card, "space-y-4 p-5 md:p-8")} data-testid="placement-intro">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary-text">
          <Gauge className="size-6" aria-hidden />
        </span>
        <h1 className="text-2xl font-semibold">{t(locale, "diag.title")}</h1>
        <p className="font-medium text-primary-text">{t(locale, "diag.lead")}</p>
        <p className="text-sm text-muted-foreground">{t(locale, "diag.steps")}</p>
        <p className="flex items-start gap-2 rounded-xl bg-warning/15 p-3 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          {t(locale, "diag.warn")}
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Link href="/ielts/diagnostic/run" className={btnPrimary}>
            {t(locale, "diag.start")}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link href="/settings" className={btnOutline}>
            {t(locale, "diag.selfReport")}
          </Link>
        </div>
      </section>
    </div>
  );
}
