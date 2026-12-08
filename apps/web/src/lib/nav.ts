import { NAV_DEFS, PROGRAMS, isProgram, toProgram, type NavGroup, type Program } from "@exam-prep/shared";
import type { MessageKey } from "@/lib/i18n";

export { PROGRAMS, isProgram, toProgram };
export type { Program };
export type NavItem = {
  key: string;
  /** i18n key of the menu label, e.g. `nav.vocab`. */
  labelKey: MessageKey;
  href: string;
  icon: string;
  group: NavGroup;
};

/** Every page of a program. The sidebar uses `menuFor`; the Practice tab lists `practiceFor`. */
export function navFor(program: Program): NavItem[] {
  return NAV_DEFS[program].map(([key, icon, group]) => ({
    key,
    labelKey: `nav.${key}` as MessageKey,
    href: `/${program}/${key}`,
    icon,
    group,
  }));
}

export type MenuTab = { key: string; labelKey: MessageKey; href: string };
export type MenuItem = {
  key: string;
  labelKey: MessageKey;
  href: string;
  icon: string;
  /** Routes that light this item (a route and everything under it). */
  within: string[];
  /** Routes inside `within` that belong to another item. */
  except: string[];
};

/** Pages that are not practice: the other tabs and the AI tutor. Everything else of a program is listed in Practice. */
const NOT_PRACTICE = new Set(["dashboard", "plan", "tutor", "stats", "progress"]);

/** The pages the Practice tab lists (extra practice outside today's step). */
export function practiceFor(program: Program): NavItem[] {
  return navFor(program).filter((item) => !NOT_PRACTICE.has(item.key));
}

/** The menu (web sidebar, phone tab bar): Today · Road · Practice · Me (Q35b). Old pages stay reachable under Practice and Me. */
export function menuFor(program: Program): MenuItem[] {
  const base = `/${program}`;
  const practice = practiceFor(program).map((item) => item.href);
  return [
    { key: "today", labelKey: "menu.today", href: `${base}/plan/today`, icon: "CalendarCheck", within: [`${base}/plan/today`], except: [] },
    { key: "plan", labelKey: "nav.plan", href: `${base}/plan`, icon: "Route", within: [`${base}/plan`], except: [`${base}/plan/today`] },
    { key: "practice", labelKey: "menu.practice", href: `${base}/practice`, icon: "Dumbbell", within: [`${base}/practice`, ...practice, `${base}/exam`, `${base}/listening`, `${base}/reading`], except: [] },
    { key: "me", labelKey: "menu.me", href: `${base}/me`, icon: "CircleUser", within: [`${base}/me`, `${base}/dashboard`, `${base}/stats`, `${base}/progress`, `${base}/tutor`, "/account", "/settings", "/guide"], except: [] },
  ];
}

const within = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");

export function isMenuItemActive(item: MenuItem, pathname: string): boolean {
  return item.within.some((href) => within(pathname, href)) && !item.except.some((href) => within(pathname, href));
}

/** Pages that share one tab strip (e.g. Overview · Statistics). */
const GROUP_TABS: Record<Program, string[][]> = {
  ielts: [["dashboard", "stats"], ["grammar", "lessons", "irregular-verbs"], ["dictation", "shadowing", "pronunciation"], ["feedback", "error-log"], ["samples", "tools"]],
  toeic: [["dashboard", "progress"], ["plan", "courses"], ["mock-tests", "parts"], ["writing", "speaking"], ["dictation", "shadowing", "pronunciation"]],
};

/** The tab strip for the page at `pathname`: only on a tab's own page (not on its sub-pages). */
export function groupTabsFor(program: Program, pathname: string): { tabs: MenuTab[]; active: string } | null {
  const keys = GROUP_TABS[program].find((group) => group.some((k) => pathname === `/${program}/${k}`));
  return keys ? { tabs: keys.map((k) => ({ key: k, labelKey: `nav.${k}` as MessageKey, href: `/${program}/${k}` })), active: pathname } : null;
}
