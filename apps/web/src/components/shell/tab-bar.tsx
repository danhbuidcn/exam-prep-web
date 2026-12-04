"use client";

import { NavLink } from "./nav-link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Ellipsis } from "lucide-react";
import { isMenuItemActive, menuFor, type MenuItem, type Program } from "@/lib/nav";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { NavIcon } from "./nav-icon";
import { LinkPending } from "./link-pending";
import type { NotificationItem } from "@exam-prep/core";
import { UnreadBadge, useNotificationRead } from "./notifications";

const TAB_KEYS = ["plan", "dashboard", "mock-tests", "vocab"];
const MoreSheet = dynamic(() => import("./more-sheet").then((m) => m.MoreSheet), { ssr: false });

/** Bottom tab bar below 1024px: 4 main tabs + a "More" sheet with every item and the account block. */
export function TabBar({
  program,
  locale,
  name,
  email,
  streak,
  xp,
  level,
  notifications = [],
}: {
  program: Program;
  locale: Locale;
  name: string | null;
  email: string;
  streak: number;
  xp: number;
  level: number;
  notifications?: NotificationItem[];
}) {
  const pathname = usePathname();
  const { unread } = useNotificationRead(notifications);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false); // the sheet mounts at the first tap and stays, so it can animate out
  if (open && !used) setUsed(true);
  const items = menuFor(program);
  const tabs = TAB_KEYS.map((k) => items.find((i) => i.key === k)).filter(Boolean) as MenuItem[];
  // "More" lights up only for pages listed in its sheet; pages outside every menu (diagnostic, onboarding) light nothing.
  const inMore = items.some((i) => !tabs.includes(i) && isMenuItemActive(i, pathname));
  const tabClass = (active: boolean) =>
    cn(
      "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] leading-4",
      active ? "font-semibold text-primary-text" : "text-muted-foreground",
    );
  return (
    <nav aria-label={t(locale, "mainNav")} className="sticky bottom-0 z-30 flex h-16 shrink-0 border-t bg-card px-1 lg:hidden">
      {tabs.map((item) => {
        const active = isMenuItemActive(item, pathname);
        return (
          <NavLink key={item.key} href={item.href} aria-current={active ? "page" : undefined} className={tabClass(active)}>
            <NavIcon name={item.icon} className="size-5" />
            <span className="truncate">{t(locale, item.labelKey)}</span>
            <LinkPending className="right-3 top-2" />
          </NavLink>
        );
      })}
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={tabClass(inMore)}>
        <span className="relative">
          <Ellipsis className="size-5" aria-hidden />
          <UnreadBadge n={unread} className="absolute -right-3 -top-2" />
        </span>
        <span>{t(locale, "moreTab")}</span>
      </button>
      {used && <MoreSheet open={open} setOpen={setOpen} program={program} locale={locale} name={name} email={email} streak={streak} xp={xp} level={level} unread={unread} />}
    </nav>
  );
}
