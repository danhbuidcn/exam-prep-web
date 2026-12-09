import { NAV_DEFS, type NavGroup, type Program } from "@exam-prep/shared";

/** Menu items that have a tab; every other item opens the "Coming soon" screen. */
const TAB_ROUTE: Record<string, string> = {
  dashboard: "/",
  plan: "/plan",
  "mock-tests": "/mock-tests",
  stats: "/stats",
  progress: "/stats",
};

export const routeFor = (key: string) => TAB_ROUTE[key] ?? `/soon?key=${key}`;
export const navLabelKey = (key: string) => `nav.${key.replace(/-/g, "_")}`;

/** The items of the "More" dialog grouped like the web menu. TOEIC has no "tools" group. */
export function moreGroups(program: Program): { group: NavGroup; keys: string[] }[] {
  const groups: NavGroup[] = ["learn", "practice", "tools"];
  return groups
    .map((group) => ({ group, keys: NAV_DEFS[program].filter(([, , g]) => g === group).map(([key]) => key) }))
    .filter((g) => g.keys.length > 0);
}
