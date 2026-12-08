"use client";

import { NavLink } from "./nav-link";
import { usePathname } from "next/navigation";
import { isMenuItemActive, menuFor, type Program } from "@/lib/nav";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LinkPending } from "./link-pending";
import { NavIcon } from "./nav-icon";

export function Sidebar({
  program,
  locale,
  onNavigate,
  className,
}: {
  program: Program;
  locale: Locale;
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname();
  // "Me" lives in the sidebar footer (the account block); the phone tab bar still lists it.
  const items = menuFor(program).filter((item) => item.key !== "me");
  return (
    <nav aria-label={t(locale, "mainNav")} className={cn("flex flex-col gap-0.5 p-3", className)}>
      {items.map((item) => {
        const active = isMenuItemActive(item, pathname);
        return (
          <NavLink
            key={item.key}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
              active ? "bg-primary/10 font-medium text-primary-text" : "text-foreground/75 hover:bg-muted hover:text-foreground",
            )}
          >
            <NavIcon name={item.icon} className="size-4" />
            <span>{t(locale, item.labelKey)}</span>
            <LinkPending />
          </NavLink>
        );
      })}
    </nav>
  );
}
