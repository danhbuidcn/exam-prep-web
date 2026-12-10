import Link from "next/link";
import { type LucideIcon } from "lucide-react";
import { type SkillCode, type StatsView } from "@exam-prep/core";
import { card } from "@/entities/study-plan";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

export const SKILLS: SkillCode[] = ["r", "l", "w", "s"];

export const HEAT = ["bg-muted", "bg-primary/30", "bg-primary/60", "bg-primary"];

export const pct = (share: number | null) => (share == null ? "—" : `${Math.round(share * 100)}%`);

export function Block({
  icon: Icon,
  title,
  children,
  className,
  testId,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  className?: string;
  testId?: string;
}) {
  return (
    <section className={cn(card, "min-w-0 space-y-3 p-4 md:p-5", className)} data-testid={testId}>
      <h2 className="flex items-center gap-2 font-semibold">
        <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-primary/10 text-primary-text">
          <Icon className="size-4" aria-hidden />
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export const Empty = ({ locale, text = "stats.empty" }: { locale: Locale; text?: string }) => (
  <p className="text-sm text-muted-foreground">{t(locale, text)}</p>
);

export const Failed = ({ s, locale }: { s: StatsView; locale: Locale }) => (
  <div className="flex flex-wrap items-center justify-between gap-3" role="alert">
    <span className="text-sm text-muted-foreground">{t(locale, "plan.loadFailed")}</span>
    <Link
      href={`/ielts/stats?range=${s.range}`}
      className="inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold hover:bg-muted"
    >
      {t(locale, "plan.retry")}
    </Link>
  </div>
);
