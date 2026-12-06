import Link from "next/link";
import { Sparkles } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import { ShellStatusRow, type ShellStatus } from "./shell-status";

/** Top bar below 1024px (the sidebar carries the status on desktop). The AI tutor button lives here so it never covers the page. */
export function TopBar({ status, program, locale }: { status: ShellStatus; program: string; locale: Locale }) {
  return (
    <div className="sticky top-0 z-20 flex items-center gap-2 border-b bg-card px-4 py-2 lg:hidden" data-testid="top-bar">
      <ShellStatusRow status={status} locale={locale} className="min-w-0 flex-1" />
      <Link href={`/${program}/tutor`} aria-label={t(locale, "s6.tutor.fab")} className="flex size-10 shrink-0 items-center justify-center rounded-full text-primary-text hover:bg-muted">
        <Sparkles className="size-5" aria-hidden />
      </Link>
    </div>
  );
}
