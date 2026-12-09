import Link from "next/link";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

export type IeltsTab = "tests" | "topic" | "type" | "history";

const TABS: { key: IeltsTab; href: string; label: string }[] = [
  { key: "tests", href: "/ielts/mock-tests", label: "ieltsTabAll" },
  { key: "topic", href: "/ielts/mock-tests?tab=topic", label: "ieltsTabTopic" },
  { key: "type", href: "/ielts/mock-tests?tab=type", label: "ieltsTabType" },
  { key: "history", href: "/ielts/mock-tests?tab=history", label: "ieltsTabHistory" },
];

export function ViewTabs({ active, locale }: { active: IeltsTab; locale: Locale }) {
  return (
    <nav
      className="flex max-w-full items-center gap-1 overflow-x-auto scroll-fade-x rounded-full bg-muted p-1"
      aria-label={t(locale, "ieltsViewBy")}
    >
      <span className="whitespace-nowrap pl-3 pr-1 text-sm text-muted-foreground">{t(locale, "ieltsViewBy")}</span>
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={active === tab.key ? "page" : undefined}
          className={cn(
            "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium",
            active === tab.key ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {t(locale, tab.label)}
        </Link>
      ))}
    </nav>
  );
}
