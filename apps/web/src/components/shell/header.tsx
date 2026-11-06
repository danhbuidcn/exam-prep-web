"use client";

import Link from "next/link";
import { useState } from "react";
import { Flame, LogOut, Menu, Settings, Sparkles } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { t, type Locale } from "@/lib/i18n";
import type { Program } from "@/lib/nav";
import { Sidebar } from "./sidebar";
import { ProgramSwitch } from "./program-switch";
import { ThemeToggle } from "./theme-toggle";
import { LocaleToggle } from "./locale-toggle";

type Theme = "system" | "light" | "dark";

export function Header({
  streak,
  xp,
  level,
  email,
  program,
  locale,
  theme,
}: {
  streak: number;
  xp: number;
  level: number;
  email: string;
  program: Program;
  locale: Locale;
  theme: Theme;
}) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          className="rounded-md p-2 hover:bg-muted lg:hidden"
          aria-label={t(locale, "menu")}
        >
          <Menu className="size-5" aria-hidden />
        </SheetTrigger>
        <SheetContent side="left" showCloseButton className="w-72 overflow-y-auto p-0">
          <SheetTitle className="px-5 pt-5 text-base font-semibold">{t(locale, "menu")}</SheetTitle>
          <Sidebar program={program} locale={locale} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <ProgramSwitch program={program} locale={locale} />
      <div className="ml-auto flex items-center gap-3">
        <ul className="hidden items-center gap-3 text-sm sm:flex" aria-label={t(locale, "progress")}>
          <li className="flex items-center gap-1" title={t(locale, "streak")}>
            <Flame className="size-4 text-amber-500" aria-hidden /> {streak}
          </li>
          <li className="flex items-center gap-1" title={t(locale, "xp")}>
            <Sparkles className="size-4 text-primary" aria-hidden /> {xp} XP
          </li>
          <li className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            {t(locale, "level")} {level}
          </li>
        </ul>
        <LocaleToggle locale={locale} />
        <ThemeToggle initial={theme} locale={locale} />
        <Link
          href="/settings"
          aria-label={t(locale, "settings")}
          title={t(locale, "settings")}
          className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Settings className="size-4" aria-hidden />
        </Link>
        <span className="hidden max-w-40 truncate text-xs text-muted-foreground md:inline" title={email}>{email}</span>
        <form action={signOut}>
          <button
            type="submit"
            aria-label={t(locale, "signOut")}
            title={t(locale, "signOut")}
            className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </form>
      </div>
    </header>
  );
}
