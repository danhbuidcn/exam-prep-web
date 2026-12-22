import { NAV_DEFS, PROGRAMS, isProgram, toProgram, type NavGroup, type Program } from "@exam-prep/shared";
import type { MessageKey } from "@exam-prep/i18n";

export { PROGRAMS, isProgram, toProgram };
export type { Program };
export type NavItem = {
  key: string;
  labelKey: MessageKey;
  href: string;
  icon: string;
  group: NavGroup;
};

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
  within: string[];
  except: string[];
};

const NOT_PRACTICE = new Set(["dashboard", "plan", "tutor", "stats", "progress", "topics"]);

export function practiceFor(program: Program): NavItem[] {
  return navFor(program).filter((item) => !NOT_PRACTICE.has(item.key));
}

export function menuFor(program: Program): MenuItem[] {
  const base = `/${program}`;
  const practice = practiceFor(program).map((item) => item.href);
  const daily: MenuItem[] = navFor(program).some((item) => item.key === "topics")
    ? [{ key: "topics", labelKey: "nav.topics", href: `${base}/topics`, icon: "MessageCircle", within: [`${base}/topics`], except: [] }]
    : [];
  return [
    { key: "today", labelKey: "menu.today", href: `${base}/plan/today`, icon: "CalendarCheck", within: [`${base}/plan/today`], except: [] },
    ...daily,
    { key: "plan", labelKey: "nav.plan", href: `${base}/plan`, icon: "Route", within: [`${base}/plan`], except: [`${base}/plan/today`] },
    {
      key: "practice",
      labelKey: "menu.practice",
      href: `${base}/practice`,
      icon: "Dumbbell",
      within: [`${base}/practice`, ...practice, `${base}/exam`, `${base}/listening`, `${base}/reading`],
      except: [],
    },
    {
      key: "me",
      labelKey: "menu.me",
      href: `${base}/me`,
      icon: "CircleUser",
      within: [`${base}/me`, `${base}/dashboard`, `${base}/stats`, `${base}/progress`, `${base}/tutor`, "/account", "/settings", "/guide"],
      except: [],
    },
  ];
}

const within = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");

export function isMenuItemActive(item: MenuItem, pathname: string): boolean {
  return item.within.some((href) => within(pathname, href)) && !item.except.some((href) => within(pathname, href));
}

const GROUP_TABS: Record<Program, string[][]> = {
  ielts: [
    ["dashboard", "stats"],
    ["grammar", "lessons", "irregular-verbs"],
    ["dictation", "shadowing", "pronunciation"],
    ["feedback", "error-log"],
    ["samples", "tools"],
  ],
  toeic: [
    ["dashboard", "progress"],
    ["plan", "courses"],
    ["mock-tests", "parts"],
    ["writing", "speaking"],
    ["dictation", "shadowing", "pronunciation"],
  ],
};

export function groupTabsFor(program: Program, pathname: string): { tabs: MenuTab[]; active: string } | null {
  const keys = GROUP_TABS[program].find((group) => group.some((k) => pathname === `/${program}/${k}`));
  return keys
    ? { tabs: keys.map((k) => ({ key: k, labelKey: `nav.${k}` as MessageKey, href: `/${program}/${k}` })), active: pathname }
    : null;
}
