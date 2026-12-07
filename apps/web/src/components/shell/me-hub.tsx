"use client";

import Link from "next/link";
import { ChartColumn, ChevronRight, LayoutDashboard } from "lucide-react";
import type { NotificationItem } from "@exam-prep/core";
import { t, type Locale } from "@/lib/i18n";
import { card } from "@/components/plan/shared";
import { cn } from "@/lib/utils";
import { useNotificationRead } from "./notifications";
import { AccountMenuLinks, ME_ROW, UserIdentity } from "./sidebar-footer";

/** "Tôi" (Q35b, Q39e look): one narrow left-aligned column: who I am, then one list of rows (overview, statistics, notifications, account, settings, guide, sign out). */
export function MeHub({ name, email, locale, notifications }: { name: string | null; email: string; locale: Locale; notifications: NotificationItem[] }) {
  const { unread } = useNotificationRead(notifications);
  const row = cn(ME_ROW, "text-foreground hover:bg-muted");
  return (
    <div className="flex max-w-[880px] flex-col gap-4">
      <h1 className="text-2xl font-semibold">{t(locale, "me.title")}</h1>
      <section className={cn(card, "flex items-center gap-3.5 px-5 py-4")}>
        <UserIdentity name={name} email={email} />
      </section>
      <nav className={cn(card, "flex flex-col gap-0.5 p-1.5")} aria-label={t(locale, "me.title")}>
        <Link href="/ielts/dashboard" className={row}>
          <LayoutDashboard className="size-5" aria-hidden />
          <span className="flex-1">{t(locale, "nav.dashboard")}</span>
          <ChevronRight className="size-[18px] text-muted-foreground" aria-hidden />
        </Link>
        <Link href="/ielts/stats" className={row}>
          <ChartColumn className="size-5" aria-hidden />
          <span className="flex-1">{t(locale, "nav.stats")}</span>
          <ChevronRight className="size-[18px] text-muted-foreground" aria-hidden />
        </Link>
        <AccountMenuLinks locale={locale} unread={unread} />
      </nav>
    </div>
  );
}
