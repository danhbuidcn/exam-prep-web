import Link from "next/link";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type IeltsTab = "tests" | "exam" | "topic" | "type" | "history";

const TABS: { key: IeltsTab; href: string; label: string }[] = [
  { key: "tests", href: "/ielts/mock-tests", label: "ieltsTabTests" },
  { key: "exam", href: "/ielts/exam", label: "ieltsTabExam" },
  { key: "topic", href: "/ielts/mock-tests?tab=topic", label: "ieltsTabTopic" },
  { key: "type", href: "/ielts/mock-tests?tab=type", label: "ieltsTabType" },
  { key: "history", href: "/ielts/mock-tests?tab=history", label: "ieltsTabHistory" },
];

/** The same five tabs on every mock-test screen, fixed at the top right of the title row. */
export function IeltsTabs({ active, locale }: { active: IeltsTab; locale: Locale }) {
  return (
    <nav className="flex max-w-full gap-1 overflow-x-auto rounded-full border bg-card p-1" aria-label={t(locale, "nav.mock-tests")}>
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={active === tab.key ? "page" : undefined}
          className={cn("whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium", active === tab.key ? "bg-primary/10 text-primary-text" : "text-foreground/80 hover:text-foreground")}
        >
          {t(locale, tab.label)}
        </Link>
      ))}
    </nav>
  );
}
