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

export function navFor(program: Program): NavItem[] {
  return NAV_DEFS[program].map(([key, icon, group]) => ({
    key,
    labelKey: `nav.${key}` as MessageKey,
    href: `/${program}/${key}`,
    icon,
    group,
  }));
}
