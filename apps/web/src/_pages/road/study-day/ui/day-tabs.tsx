import Link from "next/link";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

export function DayTabs({ active, locale }: { active: "today" | "road"; locale: Locale }) {
  const tab = (id: "today" | "road", href: string, label: string) => (
    <Link
      href={href}
      role="tab"
      aria-selected={active === id}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold",
        active === id ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </Link>
  );
  return (
    <div role="tablist" className="inline-flex w-fit rounded-full bg-muted p-1" data-testid="day-tabs">
      {tab("today", "/ielts/plan/today", t(locale, "day.tabToday"))}
      {tab("road", "/ielts/plan", t(locale, "day.tabRoad"))}
    </div>
  );
}
