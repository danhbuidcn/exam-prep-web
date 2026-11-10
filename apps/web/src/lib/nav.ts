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

/** Every page of a program (used by the "Coming soon" page and the mobile app). The sidebar uses `menuFor`. */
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
  group: NavGroup;
  /** Pages grouped under this menu item (shown as a tab strip when there are 2 or more). */
  tabs: MenuTab[];
  /** Other routes that keep this item highlighted. */
  alsoActive: string[];
};

type MenuDef = readonly [key: string, label: string, icon: string, group: NavGroup, tabs?: string[], alsoActive?: string[]];

/** The menu: 8 items for IELTS, 7 for TOEIC. Each item with `tabs` gathers several existing routes (UX review 2026-11-10). */
const MENU_DEFS: Record<Program, MenuDef[]> = {
  ielts: [
    ["dashboard", "nav.dashboard", "LayoutDashboard", "learn", ["dashboard", "stats"]],
    ["plan", "nav.plan", "Route", "learn"],
    ["vocab", "nav.vocab", "Languages", "learn"],
    ["grammar", "nav.grammar", "SpellCheck", "learn", ["grammar", "lessons"]],
    ["mock-tests", "nav.mock-tests", "FileCheck", "practice", undefined, ["exam", "impromptu", "listening", "reading", "writing", "speaking"]],
    ["dictation", "menu.listenSpeak", "Headphones", "practice", ["dictation", "shadowing", "pronunciation"]],
    ["feedback", "menu.feedbackErrors", "MessageSquareText", "practice", ["feedback", "error-log"]],
    ["samples", "menu.library", "Library", "tools", ["samples", "tools"]],
  ],
  toeic: [
    ["dashboard", "nav.dashboard", "LayoutDashboard", "learn", ["dashboard", "progress"]],
    ["plan", "nav.plan", "Route", "learn", ["plan", "courses"]],
    ["vocab", "nav.vocab", "Languages", "learn"],
    ["grammar", "nav.grammar", "SpellCheck", "learn"],
    ["mock-tests", "nav.mock-tests", "FileCheck", "practice", ["mock-tests", "parts"]],
    ["writing", "menu.writeSpeak", "PenLine", "practice", ["writing", "speaking"]],
    ["dictation", "menu.listenSpeak", "Headphones", "practice", ["dictation", "shadowing", "pronunciation"]],
  ],
};

export function menuFor(program: Program): MenuItem[] {
  return MENU_DEFS[program].map(([key, labelKey, icon, group, tabs = [key], alsoActive = []]) => ({
    key,
    labelKey: labelKey as MessageKey,
    href: `/${program}/${key}`,
    icon,
    group,
    tabs: tabs.map((k) => ({ key: k, labelKey: `nav.${k}` as MessageKey, href: `/${program}/${k}` })),
    alsoActive: alsoActive.map((k) => `/${program}/${k}`),
  }));
}

const within = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");

export function isMenuItemActive(item: MenuItem, pathname: string): boolean {
  return [item.href, ...item.tabs.map((x) => x.href), ...item.alsoActive].some((href) => within(pathname, href));
}

/** The tab strip for the page at `pathname`: only on a tab's own page (not on its sub-pages), and only for items with 2+ tabs. */
export function groupTabsFor(program: Program, pathname: string): { tabs: MenuTab[]; active: string } | null {
  const item = menuFor(program).find((i) => i.tabs.length > 1 && i.tabs.some((x) => x.href === pathname));
  return item ? { tabs: item.tabs, active: pathname } : null;
}
