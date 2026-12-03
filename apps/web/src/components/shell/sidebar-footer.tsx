"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, ChevronRight, CircleHelp, Flame, LogOut, Settings, Sparkles, User } from "lucide-react";
import type { NotificationItem } from "@exam-prep/core";
import { signOut } from "@/app/(auth)/actions";
import { clearContentCache } from "@/lib/content-cache";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { NotificationPopover, UnreadBadge, useNotificationRead } from "./notifications";

export function ProgressStats({ streak, xp, level, locale }: { streak: number; xp: number; level: number; locale: Locale }) {
  return (
    <ul className="flex items-center gap-3 text-sm" aria-label={t(locale, "progress")}>
      <li className="flex items-center gap-1 font-medium" title={t(locale, "streak")}>
        <Flame className="size-4 text-amber-500" aria-hidden /> {streak}
      </li>
      <li className="flex items-center gap-1 font-medium" title={t(locale, "xp")}>
        <Sparkles className="size-4 text-primary-text" aria-hidden /> {xp} XP
      </li>
      <li className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary-text">
        {t(locale, "level")} {level}
      </li>
    </ul>
  );
}

/** `notif`: first item "Notifications"; `onOpen` opens the popover (desktop), else it links to the page. */
export function AccountMenuLinks({ locale, onNavigate, notif }: { locale: Locale; onNavigate?: () => void; notif?: { unread: number; onOpen?: () => void } }) {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(false);
  const item = (href: string, label: string, Icon: typeof User, inner?: React.ReactNode, ariaLabel?: string) => (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={ariaLabel}
      aria-current={pathname.startsWith(href) ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm",
        pathname.startsWith(href) ? "bg-primary/10 font-medium text-primary-text" : "text-foreground/75 hover:bg-muted hover:text-foreground",
      )}
    >
      {inner ?? (
        <>
          <Icon className="size-4" aria-hidden /> {label}
        </>
      )}
    </Link>
  );
  const notifLabel = notif?.unread ? `${t(locale, "notif.title")}, ${fill(t(locale, "notif.unread"), { n: notif.unread })}` : undefined;
  const notifInner = (
    <>
      <Bell className="size-4" aria-hidden /> <span className="flex-1">{t(locale, "notif.title")}</span>
      <UnreadBadge n={notif?.unread ?? 0} />
    </>
  );
  return (
    <>
      {item("/guide", t(locale, "userGuide"), CircleHelp)}
      {notif &&
        (notif.onOpen ? (
          <button type="button" onClick={notif.onOpen} aria-label={notifLabel} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-foreground/75 hover:bg-muted hover:text-foreground">
            {notifInner}
          </button>
        ) : (
          item("/ielts/dashboard/notifications", t(locale, "notif.title"), Bell, notifInner, notifLabel)
        ))}
      {item("/account", t(locale, "account"), User)}
      {item("/settings", t(locale, "settings"), Settings)}
      <button
        type="button"
        disabled={leaving}
        aria-busy={leaving}
        onClick={() => { setLeaving(true); clearContentCache(); void signOut(); }}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-destructive hover:bg-muted disabled:opacity-60"
      >
        <LogOut className={cn("size-4", leaving && "animate-pulse")} aria-hidden /> {t(locale, "signOut")}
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
  streak,
  xp,
  level,
  name,
  email,
  locale,
  notifications = [],
}: {
  streak: number;
  xp: number;
  level: number;
  name: string | null;
  email: string;
  locale: Locale;
  notifications?: NotificationItem[];
}) {
  // One popover at a time: the account menu or the notifications box.
  const [panel, setPanel] = useState<"menu" | "notif" | null>(null);
  const open = panel !== null;
  const { unread } = useNotificationRead(notifications);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  // Close the popover when the page changes, on a click outside it, or on Escape.
  useEffect(() => setPanel(null), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setPanel(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={box} className="relative mt-auto border-t px-3 pb-4 pt-3">
      <div className="px-3 pb-2">
        <ProgressStats streak={streak} xp={xp} level={level} locale={locale} />
      </div>
      {panel === "menu" && (
        <div role="menu" className="absolute inset-x-2.5 bottom-16 z-20 flex flex-col gap-0.5 rounded-xl border bg-card p-1.5 shadow-lg">
          <AccountMenuLinks locale={locale} onNavigate={() => setPanel(null)} notif={{ unread, onOpen: () => setPanel("notif") }} />
        </div>
      )}
      {panel === "notif" && <NotificationPopover items={notifications} locale={locale} onNavigate={() => setPanel(null)} />}
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={unread ? `${t(locale, "accountMenu")}, ${fill(t(locale, "notif.unread"), { n: unread })}` : t(locale, "accountMenu")}
        onClick={() => setPanel((v) => (v ? null : "menu"))}
        className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-muted"
      >
        <UserIdentity name={name} email={email} unread={unread} />
        {open ? <ChevronDown className="size-4 text-muted-foreground" aria-hidden /> : <ChevronRight className="size-4 text-muted-foreground" aria-hidden />}
      </button>
    </div>
  );
}
