import type { Option } from "@/components/ui/picker";

/** Choices shared by the desktop cards and the phone list of Settings. `tr` translates a message key. */
type Tr = (key: string) => string;

export const BAND_OPTIONS: Option[] = Array.from({ length: 11 }, (_, i) => (4 + i * 0.5).toFixed(1)).map((b) => [b, b]);
export const SKILLS = [
  ["target_l", "skill.listening"],
  ["target_r", "skill.reading"],
  ["target_w", "skill.writing"],
  ["target_s", "skill.speaking"],
] as const;
const TIMEZONES = ["Asia/Ho_Chi_Minh", "Asia/Tokyo", "Asia/Singapore", "Europe/London", "America/New_York"];

export const bandValue = (v: string) => (v === "" ? "" : Number(v).toFixed(1));
export const timezoneOptions = (tr: Tr, current: string): Option[] =>
  (TIMEZONES.includes(current) ? TIMEZONES : [current, ...TIMEZONES]).map((z) => [z, tr(`tz.${z}`)]);
export const moduleOptions = (tr: Tr): [("academic" | "general"), string][] => [["academic", tr("moduleAcademic")], ["general", tr("moduleGeneral")]];
export const programOptions: [("ielts" | "toeic"), string][] = [["ielts", "IELTS"], ["toeic", "TOEIC"]];
export const themeOptions = (tr: Tr): [("system" | "light" | "dark"), string][] => [["system", tr("themeSystemShort")], ["light", tr("themeLight")], ["dark", tr("themeDark")]];
export const localeOptions = (tr: Tr): [("vi" | "en"), string][] => [["vi", tr("langVi")], ["en", tr("langEn")]];
export const PAUSE_DAYS = [1, 7, 30] as const;
export const labelOf = (options: Option[], value: string) => options.find(([v]) => v === value)?.[1] ?? value;
