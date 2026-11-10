"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { groupTabsFor, type Program } from "@/lib/nav";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Tab strip at the top of a menu item that gathers several pages (e.g. Overview · Statistics). */
export function GroupTabs({ program, locale }: { program: Program; locale: Locale }) {
  const pathname = usePathname();
  const group = groupTabsFor(program, pathname);
  if (!group) return null;
  return (
    <nav className="mb-6 flex max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1 sm:w-fit" aria-label={t(locale, "mainNav")}>
      {group.tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={tab.href === group.active ? "page" : undefined}
          className={cn(
            "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium",
            tab.href === group.active ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {t(locale, tab.labelKey)}
        </Link>
      ))}
    </nav>
  );
}
