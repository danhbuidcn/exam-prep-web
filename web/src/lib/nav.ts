import type { MessageKey } from "@/lib/i18n";

export type Program = "ielts" | "toeic";
export type NavItem = {
  key: string;
  /** i18n key of the menu label, e.g. `nav.vocab`. */
  labelKey: MessageKey;
  href: string;
  icon: string;
  group: "learn" | "practice" | "tools";
};

export const PROGRAMS: Program[] = ["ielts", "toeic"];
export const isProgram = (v: string): v is Program => (PROGRAMS as string[]).includes(v);

type Def = [key: string, icon: string, group: NavItem["group"]];

const IELTS: Def[] = [
  ["dashboard", "LayoutDashboard", "learn"],
  ["tutor", "Bot", "learn"],
  ["plan", "Route", "learn"],
  ["mock-tests", "FileCheck", "practice"],
  ["feedback", "MessageSquareText", "practice"],
  ["error-log", "BookX", "practice"],
  ["stats", "ChartColumn", "learn"],
  ["lessons", "GraduationCap", "learn"],
  ["grammar", "SpellCheck", "learn"],
  ["vocab", "Languages", "learn"],
  ["dictation", "Headphones", "practice"],
  ["impromptu", "Zap", "practice"],
  ["shadowing", "AudioLines", "practice"],
  ["pronunciation", "Mic", "practice"],
  ["tools", "Wrench", "tools"],
  ["samples", "Library", "tools"],
];

const TOEIC: Def[] = [
  ["dashboard", "LayoutDashboard", "learn"],
  ["plan", "Route", "learn"],
  ["mock-tests", "FileCheck", "practice"],
  ["parts", "ListChecks", "practice"],
  ["writing", "PenLine", "practice"],
  ["speaking", "MessageCircle", "practice"],
  ["courses", "GraduationCap", "learn"],
  ["grammar", "SpellCheck", "learn"],
  ["vocab", "Languages", "learn"],
  ["dictation", "Headphones", "practice"],
  ["shadowing", "AudioLines", "practice"],
  ["pronunciation", "Mic", "practice"],
  ["tutor", "Bot", "learn"],
  ["progress", "ChartColumn", "learn"],
];

export function navFor(program: Program): NavItem[] {
  return (program === "ielts" ? IELTS : TOEIC).map(([key, icon, group]) => ({
    key,
    labelKey: `nav.${key}` as MessageKey,
    href: `/${program}/${key}`,
    icon,
    group,
  }));
}

export const toProgram = (v: string): Program => (isProgram(v) ? v : "ielts");
