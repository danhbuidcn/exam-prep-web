import Link from "next/link";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** F7 Impromptu: "Practise | History" tabs under the top bar (mockup s4-write-speak 56). */
export function ImpromptuTabs({ active, locale }: { active: "practice" | "history"; locale: Locale }) {
  const tabs = [
    ["practice", "/ielts/impromptu", t(locale, "s6.imp.practice")],
    ["history", "/ielts/impromptu/history", t(locale, "s4.history")],
  ] as const;
  return (
    <nav aria-label={t(locale, "s4.impTitle")} className="flex gap-0.5 rounded-lg bg-muted p-[3px]">
      {tabs.map(([key, href, label]) => (
        <Link
          key={key}
          href={href}
          aria-current={active === key ? "page" : undefined}
          className={cn("inline-flex min-h-9 items-center rounded-md px-3 text-sm font-medium max-md:min-h-11", active === key ? "bg-card text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-muted-foreground hover:text-foreground")}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
