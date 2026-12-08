export type Program = "ielts" | "toeic";
export type NavGroup = "learn" | "practice" | "tools";
export type NavDef = readonly [key: string, icon: string, group: NavGroup];

/** Programs that have their pages built. A program not listed here is hidden: no menu, no route, no choice in Settings. */
export const PROGRAMS: Program[] = ["ielts"];
export const isProgram = (v: string): v is Program => (PROGRAMS as string[]).includes(v);
export const toProgram = (v: string): Program => (isProgram(v) ? v : "ielts");

/** The menu of each program, in order. Web and mobile build their menus from it. */
export const NAV_DEFS: Record<Program, NavDef[]> = {
  ielts: [
    ["dashboard", "LayoutDashboard", "learn"],
    ["tutor", "Bot", "learn"],
    ["plan", "Route", "learn"],
    ["mock-tests", "FileCheck", "practice"],
    ["feedback", "MessageSquareText", "practice"],
    ["error-log", "BookX", "practice"],
    ["stats", "ChartColumn", "learn"],
    ["lessons", "GraduationCap", "learn"],
    ["grammar", "SpellCheck", "learn"],
    ["irregular-verbs", "Shuffle", "learn"],
    ["vocab", "Languages", "learn"],
    ["dictation", "Headphones", "practice"],
    ["impromptu", "Zap", "practice"],
    ["shadowing", "AudioLines", "practice"],
    ["pronunciation", "Mic", "practice"],
    ["tools", "Wrench", "tools"],
    ["samples", "Library", "tools"],
  ],
  toeic: [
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
  ],
};
