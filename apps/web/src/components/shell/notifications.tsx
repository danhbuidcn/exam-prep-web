"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Award, Bell, CalendarDays, ChevronRight, Flame, Languages, Trophy, type LucideIcon } from "lucide-react";
import type { NotificationItem, NotificationKind } from "@exam-prep/core";
import { markNotificationsReadAction } from "@/app/(app)/notification-actions";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Today's reminders are marked read on this device (mockup F9); stored notes also on the server. */
const STORE = "notif-read";
const EVENT = "notif-read";
const KEEP = 200;

function readStore(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(STORE) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Unread state of a list, shared by every place that shows it (avatar badge, popover, page). */
export function useNotificationRead(items: NotificationItem[]) {
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    const sync = () => setRead(new Set(readStore()));
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const isUnread = useCallback((item: NotificationItem) => item.unread && !read.has(item.key), [read]);
  const unread = items.filter(isUnread).length;
  const markAll = useCallback(() => {
    const fresh = items.filter((i) => i.unread).map((i) => i.key);
    try {
      localStorage.setItem(STORE, JSON.stringify([...new Set([...readStore(), ...fresh])].slice(-KEEP)));
    } catch {
      // Private mode: the badge comes back on reload, nothing else breaks.
    }
    window.dispatchEvent(new Event(EVENT));
    if (items.some((i) => i.stored && i.unread)) void markNotificationsReadAction();
  }, [items]);
  return { isUnread, unread, markAll };
}

const ICON: Record<NotificationKind, LucideIcon> = {
  plan_left: CalendarDays,
  srs_due: Languages,
  streak: Flame,
  done: Award,
  badge: Trophy,
  note: Bell,
};

export function notificationText(locale: Locale, item: NotificationItem): string {
  const p = item.params;
  switch (item.kind) {
    case "streak":
      return fill(t(locale, p.met ? "notif.streak" : "notif.streakKeep"), p);
    case "done":
      return fill(t(locale, "notif.done"), { kind: t(locale, `notif.kind.${p.kind}`), xp: p.xp });
    case "badge":
      return fill(t(locale, "notif.badge"), { name: p.body });
    case "note":
      return String(p.title);
    default:
      return fill(t(locale, `notif.${item.kind}`), p);
  }
}

function whenText(locale: Locale, item: NotificationItem): string {
  if (item.group < 2) return t(locale, `notif.when.${item.group}`);
  const [y, m, d] = item.day.split("-");
  return `${d}/${m}/${y}`;
}

/** Red count on the avatar / menu item; nothing when all is read. */
export function UnreadBadge({ n, className }: { n: number; className?: string }) {
  if (!n) return null;
  return (
    <i aria-hidden className={cn("inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-semibold not-italic leading-none text-white", className)}>
      {n > 9 ? "9+" : n}
    </i>
  );
}

export function NotificationRow({ item, unread, locale, onNavigate }: { item: NotificationItem; unread: boolean; locale: Locale; onNavigate?: () => void }) {
  const Icon = ICON[item.kind];
  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        className={cn("flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 hover:bg-muted", unread && "bg-primary/5")}
        data-testid="notification"
      >
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-muted text-foreground/70">
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="text-sm font-semibold">{notificationText(locale, item)}</b>
          <small className="text-xs text-muted-foreground">{whenText(locale, item)}</small>
        </span>
        {unread && <i className="size-2 shrink-0 rounded-full bg-primary" role="img" aria-label={t(locale, "notif.unreadDot")} />}
      </Link>
    </li>
  );
}

/** Account-block popover: 4 newest + "See all" (mockup F9, notifications live with the account). */
export function NotificationPopover({ items, locale, onNavigate }: { items: NotificationItem[]; locale: Locale; onNavigate: () => void }) {
  const { isUnread, unread, markAll } = useNotificationRead(items);
  return (
    <div
      role="dialog"
      aria-label={t(locale, "notif.title")}
      className="fixed bottom-4 left-[16.5rem] z-40 flex w-80 flex-col gap-1 rounded-2xl border bg-card p-2 shadow-lg"
      data-testid="notification-popover"
    >
      <div className="flex items-center justify-between px-2 py-1">
        <b className="text-sm font-semibold">{t(locale, "notif.title")}</b>
        <button type="button" onClick={markAll} disabled={!unread} className="min-h-9 rounded-lg px-2 text-sm font-semibold text-primary-text hover:bg-muted disabled:opacity-50">
          {t(locale, "notif.markRead")}
        </button>
      </div>
      {items.length ? (
        <ul className="flex flex-col gap-0.5">
          {items.slice(0, 4).map((item) => (
            <NotificationRow key={item.key} item={item} unread={isUnread(item)} locale={locale} onNavigate={onNavigate} />
          ))}
        </ul>
      ) : (
        <p className="px-2 py-3 text-sm text-muted-foreground">{t(locale, "notif.emptyTitle")}</p>
      )}
      <Link href="/ielts/dashboard/notifications" onClick={onNavigate} className="flex min-h-10 items-center gap-1 px-2 text-sm font-semibold text-primary-text hover:underline">
        {t(locale, "notif.seeAll")}
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
