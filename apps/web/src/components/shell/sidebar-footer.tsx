"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, CircleHelp, LogOut, Settings, Sparkles, User } from "lucide-react";
import type { NotificationItem } from "@exam-prep/core";
import { signOut } from "@/app/(auth)/actions";
import { clearContentCache } from "@/lib/content-cache";
import { fill } from "@/lib/format";
import { isMenuItemActive, menuFor, type Program } from "@/lib/nav";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { UnreadBadge, useNotificationRead } from "./notifications";
import { ShellStatusRow, type ShellStatus } from "./shell-status";
import { useTutorPanel } from "@/components/tutor/tutor-panel";

/** One row of "Me": 52px tall, 20px icon, chevron at the end (mockup `rd-rows`). */
export const ME_ROW = "flex min-h-13 items-center gap-3.5 rounded-[14px] px-3.5 text-base";

/** The account rows of "Me": guide, notifications (with the unread count), account, settings, sign out. */
export function AccountMenuLinks({ locale, unread }: { locale: Locale; unread: number }) {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(false);
  const item = (href: string, label: string, Icon: typeof User, inner?: React.ReactNode, ariaLabel?: string) => (
    <Link
      href={href}
      aria-label={ariaLabel}
      aria-current={pathname.startsWith(href) ? "page" : undefined}
      className={cn(
        ME_ROW,
        pathname.startsWith(href) ? "bg-primary/10 font-medium text-primary-text" : "text-foreground hover:bg-muted",
      )}
    >
      {inner ?? (
        <>
          <Icon className="size-5" aria-hidden /> <span className="flex-1">{label}</span>
          <ChevronRight className="size-[18px] text-muted-foreground" aria-hidden />
        </>
      )}
    </Link>
  );
  const notifLabel = unread ? `${t(locale, "notif.title")}, ${fill(t(locale, "notif.unread"), { n: unread })}` : undefined;
  const notifInner = (
    <>
      <Bell className="size-5" aria-hidden /> <span className="flex-1">{t(locale, "notif.title")}</span>
      <UnreadBadge n={unread} />
      <ChevronRight className="size-[18px] text-muted-foreground" aria-hidden />
    </>
  );
  return (
    <>
      {item("/guide", t(locale, "userGuide"), CircleHelp)}
      {item("/ielts/dashboard/notifications", t(locale, "notif.title"), Bell, notifInner, notifLabel)}
      {item("/account", t(locale, "account"), User)}
      {item("/settings", t(locale, "settings"), Settings)}
      <button
        type="button"
        disabled={leaving}
        aria-busy={leaving}
        onClick={() => { setLeaving(true); clearContentCache(); void signOut(); }}
        className={cn(ME_ROW, "w-full text-left font-semibold text-destructive disabled:opacity-60")}
      >
        <LogOut className={cn("size-5", leaving && "animate-pulse")} aria-hidden /> {t(locale, "signOut")}
      </button>
    </>
  );
}

export function UserIdentity({ name, email, unread = 0 }: { name: string | null; email: string; unread?: number }) {
  return (
    <>
      <span className="relative shrink-0">
        <Avatar name={name} email={email} />
        <UnreadBadge n={unread} className="absolute -right-1.5 -top-1.5 ring-2 ring-sidebar" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        {name && <span className="truncate text-sm font-medium">{name}</span>}
        <span className={cn("truncate", name ? "text-xs text-muted-foreground" : "text-sm font-medium")}>{email}</span>
      </span>
    </>
  );
}

export function SidebarFooter({
  status,
  name,
  email,
  locale,
  program,
  notifications = [],
}: {
  status: ShellStatus;
  name: string | null;
  email: string;
  locale: Locale;
  program: Program;
  notifications?: NotificationItem[];
}) {
  const { unread } = useNotificationRead(notifications);
  const pathname = usePathname();
  const meHref = `/${program}/me`;
  const tutorHref = `/${program}/tutor`;
  const onMe = pathname === meHref;
  const onTutor = pathname === tutorHref || pathname.startsWith(`${tutorHref}/`);
  const meItem = menuFor(program).find((item) => item.key === "me");
  const inMe = !onTutor && !!meItem && isMenuItemActive(meItem, pathname);
  const panel = useTutorPanel();
  const tutorRow = "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm";
  const tutorOn = "bg-primary/10 font-medium text-primary-text";
  const tutorOff = "text-foreground/75 hover:bg-muted hover:text-foreground";
  return (
    <div className="mt-auto flex flex-col gap-1 border-t px-3 pb-4 pt-3">
      <div className="px-3 pb-2">
        <ShellStatusRow status={status} locale={locale} stacked />
      </div>
      {/* On the tutor page the row is the current page; elsewhere it opens/closes the side panel. */}
      {onTutor ? (
        <Link href={tutorHref} aria-current="page" className={cn(tutorRow, tutorOn)}>
          <Sparkles className="size-4" aria-hidden /> {t(locale, "s6.tutor.title")}
        </Link>
      ) : (
        <button type="button" aria-pressed={panel.open} onClick={() => panel.setOpen(!panel.open)} className={cn(tutorRow, panel.open ? tutorOn : tutorOff)}>
          <Sparkles className="size-4" aria-hidden /> {t(locale, "s6.tutor.title")}
        </button>
      )}
      {/* The whole account block is one link to "Me" (which lists notifications, account, settings, guide, sign out). */}
      <Link
        href={meHref}
        aria-label={unread && !onMe ? `${t(locale, "menu.me")}, ${fill(t(locale, "notif.unread"), { n: unread })}` : t(locale, "menu.me")}
        aria-current={inMe ? "page" : undefined}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left",
          inMe ? "bg-primary/10 text-primary-text" : "hover:bg-muted",
        )}
      >
        <UserIdentity name={name} email={email} unread={onMe ? 0 : unread} />
        <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
      </Link>
    </div>
  );
}
