"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Bell, Settings } from "lucide-react";
import type { NotificationItem } from "@exam-prep/core";
import { foldText } from "@exam-prep/shared";
import { ListFrame, type ListFilterDef } from "@/shared/ui";
import { LoadMoreFooter } from "@/shared/ui";
import { btnOutline, btnPrimary, card, chip } from "@/entities/study-plan";
import { NotificationRow, notificationText, useNotificationRead } from "@/features/notifications";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

type Permission = "default" | "denied" | "granted" | "unsupported";

function usePermission(): [Permission | null, (p: Permission) => void] {
  const [perm, setPerm] = useState<Permission | null>(null);
  useEffect(() => setPerm(typeof Notification === "undefined" ? "unsupported" : Notification.permission), []);
  return [perm, setPerm];
}

function PermissionCard({ locale }: { locale: Locale }) {
  const [perm, setPerm] = usePermission();
  const [asking, setAsking] = useState(false);
  const [enabled, setEnabled] = useState(false);
  if (perm === "denied") {
    return (
      <p
        className="flex items-start gap-2 rounded-2xl border border-warning/40 bg-warning/10 p-3 text-sm"
        role="status"
        data-testid="perm-blocked"
      >
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
        {t(locale, "notifications.permBlocked")}
      </p>
    );
  }
  if (perm !== "default")
    return enabled ? (
      <p className="text-sm font-medium text-success" role="status">
        {t(locale, "notifications.enabled")}
      </p>
    ) : null;
  const allow = async () => {
    const result = await Notification.requestPermission();
    setAsking(false);
    setPerm(result);
    setEnabled(result === "granted");
  };
  return (
    <div className={cn(card, "flex flex-wrap items-center gap-3 p-4")} data-testid="perm-ask">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-muted text-foreground/70">
        <Bell className="size-[18px]" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="text-sm font-semibold">{t(locale, "notifications.permTitle")}</b>
        <small className="text-xs text-muted-foreground">{t(locale, "notifications.permDesc")}</small>
      </span>
      <button type="button" className={cn(btnPrimary, "min-h-10 w-full px-4 sm:w-auto")} onClick={() => setAsking(true)}>
        {t(locale, "notifications.permEnable")}
      </button>
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent showCloseButton={false}>
          <DialogTitle>{t(locale, "notifications.permEnable")}</DialogTitle>
          <p className="text-sm text-muted-foreground">{t(locale, "notifications.permAsk")}</p>
          <DialogFooter>
            <button type="button" className={btnOutline} onClick={() => setAsking(false)}>
              {t(locale, "notifications.cancel")}
            </button>
            <button type="button" className={btnPrimary} onClick={allow}>
              {t(locale, "notifications.permAllow")}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const PAGE = 20;

export function NotificationsScreen({ items, locale }: { items: NotificationItem[] | null; locale: Locale }) {
  const list = useMemo(() => items ?? [], [items]);
  const { isUnread, unread, markAll, markOne } = useNotificationRead(list);
  const params = useSearchParams();
  const q = (params.get("q") ?? "").slice(0, 60);
  const onlyUnread = params.get("unread") === "1";
  const [shown, setShown] = useState(PAGE);
  const matches = useMemo(() => {
    const needle = foldText(q).trim();
    return list.filter((i) => (!onlyUnread || isUnread(i)) && (!needle || foldText(notificationText(locale, i)).includes(needle)));
  }, [list, q, onlyUnread, isUnread, locale]);
  useEffect(() => setShown(PAGE), [q, onlyUnread]);
  const visible = matches.slice(0, shown);
  const filters: ListFilterDef[] = [
    { key: "unread", label: t(locale, "list.f.unread"), options: [{ value: "1", label: t(locale, "list.unreadOnly") }] },
  ];
  return (
    <div className="mx-auto w-full max-w-[816px] space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="hidden text-2xl font-semibold lg:block">{t(locale, "notifications.title")}</h1>
        {items && (
          <span
            className={cn(chip, unread ? "bg-primary/10 text-primary-text" : "bg-muted text-muted-foreground")}
            data-testid="unread-chip"
          >
            {unread ? fill(t(locale, "notifications.unread"), { n: unread }) : t(locale, "notifications.allRead")}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={cn(btnOutline, "min-h-10 px-4")} onClick={markAll} disabled={!unread}>
          {t(locale, "notifications.markAll")}
        </button>
        <Link href="/settings" className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold hover:bg-muted">
          <Settings className="size-4" aria-hidden />
          {t(locale, "notifications.settings")}
        </Link>
      </div>
      <PermissionCard locale={locale} />
      {!items ? (
        <div className={cn(card, "flex flex-col items-center gap-3 p-6 text-center")} role="alert" data-testid="notif-error">
          <p className="font-semibold">{t(locale, "notifications.error")}</p>
          <Link href="/ielts/dashboard/notifications" className={btnOutline}>
            {t(locale, "notifications.retry")}
          </Link>
        </div>
      ) : list.length === 0 ? (
        <div className={cn(card, "flex flex-col items-center gap-2 p-6 text-center")} data-testid="notif-empty">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Bell className="size-6" aria-hidden />
          </span>
          <p className="font-semibold">{t(locale, "notifications.emptyTitle")}</p>
          <p className="text-sm text-muted-foreground">{t(locale, "notifications.emptyDesc")}</p>
        </div>
      ) : (
        <ListFrame
          locale={locale}
          placeholder={t(locale, "list.search.notifications")}
          filters={filters}
          state={{ q, filters: onlyUnread ? { unread: "1" } : {}, page: 1, size: PAGE }}
          total={matches.length}
          defaultSize={PAGE}
          paging={false}
          footer={
            <LoadMoreFooter
              shown={visible.length}
              total={matches.length}
              batch={PAGE}
              pending={false}
              failed={false}
              onMore={() => setShown(shown + PAGE)}
              locale={locale}
            />
          }
        >
          {([0, 1, 2] as const).map((group) => {
            const rows = visible.filter((i) => i.group === group);
            if (!rows.length) return null;
            return (
              <section key={group} className="space-y-2 pb-3">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t(locale, `notifications.group.${group}`)}
                </h2>
                <ul className={cn(card, "flex flex-col gap-0.5 p-1.5")}>
                  {rows.map((item) => (
                    <NotificationRow key={item.key} item={item} unread={isUnread(item)} locale={locale} onNavigate={() => markOne(item)} />
                  ))}
                </ul>
              </section>
            );
          })}
        </ListFrame>
      )}
    </div>
  );
}
