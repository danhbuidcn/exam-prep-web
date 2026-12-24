"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@exam-prep/i18n";
import { ShellStatusRow, type ShellStatus } from "./shell-status";

export function TopBar({ status, locale }: { status: ShellStatus; locale: Locale }) {
  const path = usePathname();
  if (/\/me\/?$/.test(path)) return null;
  return (
    <div className="sticky top-0 z-20 flex items-center gap-2 border-b bg-card px-4 py-2 lg:hidden" data-testid="top-bar">
      <ShellStatusRow status={status} locale={locale} className="min-w-0 flex-1" />
    </div>
  );
}
