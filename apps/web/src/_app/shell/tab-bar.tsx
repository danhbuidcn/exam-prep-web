"use client";

import { useEffect } from "react";
import { NavLink } from "./nav-link";
import { usePathname, useRouter } from "next/navigation";
import { isMenuItemActive, menuFor, type Program } from "@/shared/config";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { NavIcon } from "@/shared/ui";
import { LinkPending } from "@/shared/ui";
import type { NotificationItem } from "@exam-prep/core";
import { useNotificationRead } from "@/features/notifications";
import { UnreadBadge } from "@/shared/ui";

export function TabBar({ program, locale, notifications = [] }: { program: Program; locale: Locale; notifications?: NotificationItem[] }) {
  const pathname = usePathname();
  const { unread } = useNotificationRead(notifications);
  const router = useRouter();
  useEffect(() => {
    const warm = () => menuFor(program).forEach((item) => router.prefetch(item.href));
    const idle = window.requestIdleCallback ? window.requestIdleCallback(warm, { timeout: 4000 }) : window.setTimeout(warm, 2000);
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(idle) : window.clearTimeout(idle));
  }, [program, router]);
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
              "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-px text-xs leading-4",
              active ? "font-semibold text-primary-text" : "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "relative flex h-[30px] w-14 items-center justify-center rounded-full transition-colors duration-[var(--dur-base)]",
                active && "bg-primary/20",
              )}
            >
              <NavIcon name={item.icon} className="size-5" />
              {item.key === "me" && <UnreadBadge n={unread} className="absolute right-1 top-0" />}
            </span>
            <span className="truncate">{t(locale, item.labelKey)}</span>
            <LinkPending className="right-3 top-2" />
          </NavLink>
        );
      })}
    </nav>
  );
}
