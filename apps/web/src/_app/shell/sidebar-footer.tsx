"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, ChevronRight } from "lucide-react";
import type { NotificationItem } from "@exam-prep/core";
import { t, type Locale } from "@exam-prep/i18n";
import { UserIdentity } from "@/features/account-menu";
import { useNotificationRead } from "@/features/notifications";
import { useTutorPanel } from "@/features/tutor";
import { isMenuItemActive, menuFor, type Program } from "@/shared/config";
import { cn, fill } from "@/shared/lib";
import { ShellStatusRow, type ShellStatus } from "./shell-status";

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
      {onTutor ? (
        <Link href={tutorHref} aria-current="page" className={cn(tutorRow, tutorOn)}>
          <Bot className="size-4" aria-hidden /> {t(locale, "tutor.title")}
        </Link>
      ) : (
        <button
          type="button"
          aria-pressed={panel.open}
          onClick={() => panel.setOpen(!panel.open)}
          className={cn(tutorRow, panel.open ? tutorOn : tutorOff)}
        >
          <Bot className="size-4" aria-hidden /> {t(locale, "tutor.title")}
        </button>
      )}
      <Link
        href={meHref}
        aria-label={
          unread && !onMe ? `${t(locale, "menu.me")}, ${fill(t(locale, "notifications.unread"), { n: unread })}` : t(locale, "menu.me")
        }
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
