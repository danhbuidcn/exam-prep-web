"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Award, Bell, CalendarDays, Flame, Languages, Trophy, type LucideIcon } from "lucide-react";
import type { NotificationItem, NotificationKind } from "@exam-prep/core";
import { markNotificationsReadAction } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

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
  const remember = useCallback((keys: string[]) => {
    try {
      localStorage.setItem(STORE, JSON.stringify([...new Set([...readStore(), ...keys])].slice(-KEEP)));
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  }, []);
  const markAll = useCallback(() => {
    remember(items.filter((i) => i.unread).map((i) => i.key));
    if (items.some((i) => i.stored && i.unread)) void markNotificationsReadAction();
  }, [items, remember]);
  const markOne = useCallback(
    (item: NotificationItem) => {
      if (!item.unread) return;
      remember([item.key]);
      if (item.stored) void markNotificationsReadAction(item.key);
    },
    [remember],
  );
  return { isUnread, unread, markAll, markOne };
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
      return fill(t(locale, p.met ? "notifications.streak" : "notifications.streakKeep"), p);
    case "done":
      return fill(t(locale, "notifications.done"), { kind: t(locale, `notifications.kind.${p.kind}`), xp: p.xp });
    case "badge":
      return fill(t(locale, "notifications.badge"), { name: p.body });
    case "note":
      return String(p.title);
    default:
      return fill(t(locale, `notifications.${item.kind}`), p);
  }
}

function whenText(locale: Locale, item: NotificationItem): string {
  if (item.group < 2) return t(locale, `notifications.when.${item.group}`);
  const [y, m, d] = item.day.split("-");
  return `${d}/${m}/${y}`;
}

export function NotificationRow({
  item,
  unread,
  locale,
  onNavigate,
}: {
  item: NotificationItem;
  unread: boolean;
  locale: Locale;
  onNavigate?: () => void;
}) {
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
          <b className={cn("text-sm", unread ? "font-semibold" : "font-normal text-muted-foreground")}>{notificationText(locale, item)}</b>
          <small className="text-xs text-muted-foreground">{whenText(locale, item)}</small>
        </span>
        {unread && <i className="size-2 shrink-0 rounded-full bg-primary" role="img" aria-label={t(locale, "notifications.unreadDot")} />}
      </Link>
    </li>
  );
}
