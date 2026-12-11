"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import type { Program } from "@/shared/config";

export function SubHead({ program, locale }: { program: Program; locale: Locale }) {
  const pathname = usePathname();
  const key = pathname.startsWith("/settings")
    ? "settings"
    : pathname.startsWith("/account")
      ? "account"
      : pathname.startsWith("/guide")
        ? "userGuide"
        : pathname.startsWith(`/${program}/dashboard/notifications`)
          ? "notifications.title"
          : pathname.startsWith(`/${program}/tutor`)
            ? "tutor.title"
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
