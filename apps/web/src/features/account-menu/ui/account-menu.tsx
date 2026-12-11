"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, CircleHelp, LogOut, Settings, User } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import { clearContentCache, cn, fill } from "@/shared/lib";
import { Avatar, UnreadBadge } from "@/shared/ui";

export const ME_ROW = "flex min-h-13 items-center gap-3.5 rounded-[14px] px-3.5 text-base";

export function AccountMenuLinks({ locale, unread, onSignOut }: { locale: Locale; unread: number; onSignOut: () => Promise<void> }) {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(false);
  const item = (href: string, label: string, Icon: typeof User, inner?: React.ReactNode, ariaLabel?: string) => (
    <Link
      href={href}
      aria-label={ariaLabel}
      aria-current={pathname.startsWith(href) ? "page" : undefined}
      className={cn(ME_ROW, pathname.startsWith(href) ? "bg-primary/10 font-medium text-primary-text" : "text-foreground hover:bg-muted")}
    >
      {inner ?? (
        <>
          <Icon className="size-5" aria-hidden /> <span className="flex-1">{label}</span>
          <ChevronRight className="size-[18px] text-muted-foreground" aria-hidden />
        </>
      )}
    </Link>
  );
  const notifLabel = unread ? `${t(locale, "notifications.title")}, ${fill(t(locale, "notifications.unread"), { n: unread })}` : undefined;
  const notifInner = (
    <>
      <Bell className="size-5" aria-hidden /> <span className="flex-1">{t(locale, "notifications.title")}</span>
      <UnreadBadge n={unread} />
      <ChevronRight className="size-[18px] text-muted-foreground" aria-hidden />
    </>
  );
  return (
    <>
      {item("/guide", t(locale, "userGuide"), CircleHelp)}
      {item("/ielts/dashboard/notifications", t(locale, "notifications.title"), Bell, notifInner, notifLabel)}
      {item("/account", t(locale, "account"), User)}
      {item("/settings", t(locale, "settings"), Settings)}
      <button
        type="button"
        disabled={leaving}
        aria-busy={leaving}
        onClick={() => {
          setLeaving(true);
          clearContentCache();
          void onSignOut();
        }}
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
