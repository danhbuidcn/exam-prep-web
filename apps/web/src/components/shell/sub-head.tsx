"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import type { Program } from "@/lib/nav";

/** Below 1024px there is no sidebar: sub pages (Settings, Account, Notifications, AI tutor) get a back row (to "Me") with the page name. */
export function SubHead({ program, locale }: { program: Program; locale: Locale }) {
  const pathname = usePathname();
  const key = pathname.startsWith("/settings")
    ? "settings"
    : pathname.startsWith("/account")
      ? "account"
      : pathname.startsWith("/guide")
        ? "userGuide"
        : pathname.startsWith(`/${program}/dashboard/notifications`)
          ? "notif.title"
          : pathname.startsWith(`/${program}/tutor`)
            ? "s6.tutor.title"
            : null;
  if (!key) return null;
  return (
    <div className="mb-4 flex items-center gap-1 lg:hidden">
      <Link
        href={`/${program}/me`}
        aria-label={t(locale, "back")}
        className="flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
      >
        <ChevronLeft className="size-5" aria-hidden />
      </Link>
      <b className="text-base font-bold">{t(locale, key)}</b>
    </div>
  );
}
