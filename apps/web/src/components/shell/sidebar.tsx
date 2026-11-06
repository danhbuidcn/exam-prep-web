"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navFor, type Program } from "@/lib/nav";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { NavIcon } from "./nav-icon";

const GROUPS = [
  ["learn", "groupLearn"],
  ["practice", "groupPractice"],
  ["tools", "groupTools"],
] as const;

export function Sidebar({
  program,
  locale,
  onNavigate,
}: {
  program: Program;
  locale: Locale;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const items = navFor(program);
  return (
    <nav aria-label={t(locale, "mainNav")} className="flex flex-col gap-4 p-3">
      {GROUPS.map(([group, labelKey]) => {
        const list = items.filter((i) => i.group === group);
        if (!list.length) return null;
        return (
          <div key={group} className="flex flex-col gap-0.5">
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t(locale, labelKey)}
            </p>
            {list.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-primary/10 font-medium text-primary"
                      : "text-foreground/75 hover:bg-muted hover:text-foreground",
                  )}
                >
                  <NavIcon name={item.icon} className="size-4" />
                  <span>{t(locale, item.labelKey)}</span>
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}
