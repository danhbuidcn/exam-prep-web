"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, Flame, LogOut, Settings, Sparkles, User } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { clearContentCache } from "@/lib/content-cache";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";

export function ProgressStats({ streak, xp, level, locale }: { streak: number; xp: number; level: number; locale: Locale }) {
  return (
    <ul className="flex items-center gap-3 text-sm" aria-label={t(locale, "progress")}>
      <li className="flex items-center gap-1 font-medium" title={t(locale, "streak")}>
        <Flame className="size-4 text-amber-500" aria-hidden /> {streak}
      </li>
      <li className="flex items-center gap-1 font-medium" title={t(locale, "xp")}>
        <Sparkles className="size-4 text-primary-text" aria-hidden /> {xp} XP
      </li>
      <li className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary-text">
        {t(locale, "level")} {level}
      </li>
    </ul>
  );
}

export function AccountMenuLinks({ locale, onNavigate }: { locale: Locale; onNavigate?: () => void }) {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(false);
  const item = (href: string, label: string, Icon: typeof User) => (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={pathname.startsWith(href) ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm",
        pathname.startsWith(href) ? "bg-primary/10 font-medium text-primary-text" : "text-foreground/75 hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="size-4" aria-hidden /> {label}
    </Link>
  );
  return (
    <>
      {item("/account", t(locale, "account"), User)}
      {item("/settings", t(locale, "settings"), Settings)}
      <button
        type="button"
        disabled={leaving}
        aria-busy={leaving}
        onClick={() => { setLeaving(true); clearContentCache(); void signOut(); }}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-destructive hover:bg-muted disabled:opacity-60"
      >
        <LogOut className={cn("size-4", leaving && "animate-pulse")} aria-hidden /> {t(locale, "signOut")}
      </button>
    </>
  );
}

export function UserIdentity({ name, email }: { name: string | null; email: string }) {
  return (
    <>
      <Avatar name={name} email={email} />
      <span className="flex min-w-0 flex-1 flex-col">
        {name && <span className="truncate text-sm font-medium">{name}</span>}
        <span className={cn("truncate", name ? "text-xs text-muted-foreground" : "text-sm font-medium")}>{email}</span>
      </span>
    </>
  );
}

export function SidebarFooter({
  streak,
  xp,
  level,
  name,
  email,
  locale,
}: {
  streak: number;
  xp: number;
  level: number;
  name: string | null;
  email: string;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  // Close the popover when the page changes, on a click outside it, or on Escape.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={box} className="relative mt-auto border-t px-3 pb-4 pt-3">
      <div className="px-3 pb-2">
        <ProgressStats streak={streak} xp={xp} level={level} locale={locale} />
      </div>
      {open && (
        <div role="menu" className="absolute inset-x-2.5 bottom-16 z-20 flex flex-col gap-0.5 rounded-xl border bg-card p-1.5 shadow-lg">
          <AccountMenuLinks locale={locale} onNavigate={() => setOpen(false)} />
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t(locale, "accountMenu")}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-muted"
      >
        <UserIdentity name={name} email={email} />
        {open ? <ChevronDown className="size-4 text-muted-foreground" aria-hidden /> : <ChevronRight className="size-4 text-muted-foreground" aria-hidden />}
      </button>
    </div>
  );
}
