"use client";

import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { isMenuItemActive, menuFor, type Program } from "@/lib/nav";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { NavIcon } from "./nav-icon";
import { NavLink } from "./nav-link";
import { AccountMenuLinks, ProgressStats, UserIdentity } from "./sidebar-footer";

const GROUPS = [
  ["learn", "groupLearn"],
  ["practice", "groupPractice"],
  ["tools", "groupTools"],
] as const;

/** The "More" sheet of the phone tab bar. Loaded on first tap (tab-bar.tsx), so base-ui's dialog stays out of every page's first JS. */
export function MoreSheet({
  open,
  setOpen,
  program,
  locale,
  name,
  email,
  streak,
  xp,
  level,
  unread,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  program: Program;
  locale: Locale;
  name: string | null;
  email: string;
  streak: number;
  xp: number;
  level: number;
  unread: number;
}) {
  const pathname = usePathname();
  const items = menuFor(program);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          showCloseButton
          className="max-h-[85dvh] gap-0 overflow-y-auto rounded-t-2xl p-4 pb-6 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[480px] sm:max-h-[80dvh] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border"
        >
          <SheetTitle className="pb-3 text-center text-base font-semibold">{t(locale, "allItems")}</SheetTitle>
          <div className="flex flex-col gap-2.5 border-b pb-3">
            <div className="flex items-center gap-2.5">
              <UserIdentity name={name} email={email} unread={unread} />
            </div>
            <ProgressStats streak={streak} xp={xp} level={level} locale={locale} />
          </div>
          {GROUPS.map(([group, labelKey]) => {
            const list = items.filter((i) => i.group === group);
            if (!list.length) return null;
            return (
              <div key={group}>
                <p className="pb-2 pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t(locale, labelKey)}</p>
                <div className="grid grid-cols-3 gap-2">
                  {list.map((item) => {
                    const active = isMenuItemActive(item, pathname);
                    return (
                      <NavLink
                        key={item.key}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-21 flex-col items-center gap-1.5 rounded-2xl px-1 py-3 text-center text-[13px] leading-4",
                          active ? "font-semibold text-primary-text" : "hover:bg-muted",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-11 items-center justify-center rounded-xl",
                            active ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary-text",
                          )}
                        >
                          <NavIcon name={item.icon} className="size-5" />
                        </span>
                        <span>{t(locale, item.labelKey)}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
          <p className="pb-2 pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t(locale, "account")}</p>
          <div className="flex flex-col gap-0.5">
            <AccountMenuLinks locale={locale} onNavigate={() => setOpen(false)} notif={{ unread }} />
          </div>
        </SheetContent>
    </Sheet>
  );
}
