export type Locale = "vi" | "en";

export const toLocale = (v: string): Locale => (v === "en" ? "en" : "vi");

const dict = {
  vi: {
    comingSoon: "Sắp có",
    comingSoonDesc: "Tính năng này đang được xây dựng.",
    settings: "Cài đặt",
    signOut: "Đăng xuất",
    menu: "Menu",
    mainNav: "Điều hướng chính",
    program: "Chương trình",
    theme: "Giao diện",
    themeSystem: "Theo hệ thống",
    themeLight: "Sáng",
    themeDark: "Tối",
    language: "Ngôn ngữ",
    progress: "Tiến độ",
    streak: "Chuỗi ngày",
    xp: "XP",
    level: "Cấp",
    groupLearn: "Học tập",
    groupPractice: "Luyện tập",
    groupTools: "Tiện ích",
  },
  en: {
    comingSoon: "Coming soon",
    comingSoonDesc: "This feature is under construction.",
    settings: "Settings",
    signOut: "Sign out",
    menu: "Menu",
    mainNav: "Main navigation",
    program: "Program",
    theme: "Theme",
    themeSystem: "System",
    themeLight: "Light",
    themeDark: "Dark",
    language: "Language",
    progress: "Progress",
    streak: "Streak",
    xp: "XP",
    level: "Level",
    groupLearn: "Learn",
    groupPractice: "Practice",
    groupTools: "Extras",
  },
} as const;

export type MessageKey = keyof (typeof dict)["vi"];

export function t(locale: Locale, key: MessageKey): string {
  return dict[locale][key];
}
