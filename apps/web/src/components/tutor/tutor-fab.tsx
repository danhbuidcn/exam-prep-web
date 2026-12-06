"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

/** Round button bottom right on wide screens (below 1024px the tutor button is in the top bar, so it never covers the page). Hidden on the tutor page itself. */
export function TutorFab({ program, locale }: { program: string; locale: Locale }) {
  const href = `/${program}/tutor`;
  const pathname = usePathname();
  if (pathname === href || pathname.startsWith(`${href}/`)) return null;
  return (
    <Link
      href={href}
      aria-label={t(locale, "s6.tutor.fab")}
      className="fixed bottom-6 right-6 z-30 hidden size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary/80 lg:flex"
    >
      <Sparkles className="size-6" aria-hidden />
    </Link>
  );
}
