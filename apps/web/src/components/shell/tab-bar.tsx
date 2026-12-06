"use client";

import { NavLink } from "./nav-link";
import { usePathname } from "next/navigation";
import { isMenuItemActive, menuFor, type Program } from "@/lib/nav";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { NavIcon } from "./nav-icon";
import { LinkPending } from "./link-pending";
import type { NotificationItem } from "@exam-prep/core";
import { UnreadBadge, useNotificationRead } from "./notifications";

/** Bottom tab bar below 1024px: the 4 tabs of the menu. The notification count sits on "Me", where notifications live. */
export function TabBar({ program, locale, notifications = [] }: { program: Program; locale: Locale; notifications?: NotificationItem[] }) {
  const pathname = usePathname();
  const { unread } = useNotificationRead(notifications);
  return (
    <nav aria-label={t(locale, "mainNav")} className="sticky bottom-0 z-30 flex h-16 shrink-0 border-t bg-card px-1 lg:hidden">
      {menuFor(program).map((item) => {
        const active = isMenuItemActive(item, pathname);
        return (
          <NavLink
            key={item.key}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] leading-4",
              active ? "font-semibold text-primary-text" : "text-muted-foreground",
            )}
          >
            <span className="relative">
              <NavIcon name={item.icon} className="size-5" />
              {item.key === "me" && <UnreadBadge n={unread} className="absolute -right-3 -top-2" />}
            </span>
            <span className="truncate">{t(locale, item.labelKey)}</span>
            <LinkPending className="right-3 top-2" />
          </NavLink>
        );
      })}
    </nav>
  );
}
