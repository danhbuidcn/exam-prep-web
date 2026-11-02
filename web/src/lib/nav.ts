export type Program = "ielts" | "toeic";
export type NavItem = {
  key: string;
  label: { vi: string; en: string };
  href: string;
  icon: string;
  group: "learn" | "practice" | "tools";
};

export const PROGRAMS: Program[] = ["ielts", "toeic"];
export const isProgram = (v: string): v is Program => (PROGRAMS as string[]).includes(v);

type Def = [key: string, vi: string, en: string, icon: string, group: NavItem["group"]];

const IELTS: Def[] = [
  ["dashboard", "Tổng quan", "Dashboard", "LayoutDashboard", "learn"],
  ["tutor", "Gia sư AI", "AI Tutor", "Bot", "learn"],
  ["plan", "Lộ trình", "Study Plan", "Route", "learn"],
  ["mock-tests", "Đề thi thử", "Mock Tests", "FileCheck", "practice"],
  ["feedback", "Nhận xét", "Feedback", "MessageSquareText", "practice"],
  ["error-log", "Nhật ký lỗi", "Error Log", "BookX", "practice"],
  ["stats", "Thống kê", "Statistics", "ChartColumn", "learn"],
  ["lessons", "Bài học", "Lessons", "GraduationCap", "learn"],
  ["grammar", "Ngữ pháp", "Grammar", "SpellCheck", "learn"],
  ["vocab", "Từ vựng", "Vocabulary", "Languages", "learn"],
  ["dictation", "Chính tả", "Dictation", "Headphones", "practice"],
  ["impromptu", "Impromptu", "Impromptu", "Zap", "practice"],
  ["shadowing", "Shadowing", "Shadowing", "AudioLines", "practice"],
  ["pronunciation", "Phát âm", "Pronunciation", "Mic", "practice"],
  ["tools", "Công cụ", "Tools", "Wrench", "tools"],
  ["samples", "Bài mẫu", "Samples", "Library", "tools"],
];

const TOEIC: Def[] = [
  ["dashboard", "Tổng quan", "Dashboard", "LayoutDashboard", "learn"],
  ["plan", "Lộ trình", "Study Plan", "Route", "learn"],
  ["mock-tests", "Đề thi thử", "Mock Tests", "FileCheck", "practice"],
  ["parts", "Luyện Part", "Part Practice", "ListChecks", "practice"],
  ["writing", "Viết", "Writing", "PenLine", "practice"],
  ["speaking", "Nói", "Speaking", "MessageCircle", "practice"],
  ["courses", "Khoá học", "Courses", "GraduationCap", "learn"],
  ["grammar", "Ngữ pháp", "Grammar", "SpellCheck", "learn"],
  ["vocab", "Từ vựng", "Vocabulary", "Languages", "learn"],
  ["dictation", "Chính tả", "Dictation", "Headphones", "practice"],
  ["shadowing", "Shadowing", "Shadowing", "AudioLines", "practice"],
  ["pronunciation", "Phát âm", "Pronunciation", "Mic", "practice"],
  ["tutor", "Gia sư AI", "AI Tutor", "Bot", "learn"],
  ["progress", "Thống kê", "Progress", "ChartColumn", "learn"],
];

export function navFor(program: Program): NavItem[] {
  return (program === "ielts" ? IELTS : TOEIC).map(([key, vi, en, icon, group]) => ({
    key,
    label: { vi, en },
    href: `/${program}/${key}`,
    icon,
    group,
  }));
}

export const toProgram = (v: string): Program => (isProgram(v) ? v : "ielts");
