export const DEFAULT_TIMEZONE = "Asia/Ho_Chi_Minh";
export const POLICY_VERSION = "2026-11";
export const CONSENT_KINDS = ["terms", "voice"] as const;
export type ConsentKind = (typeof CONSENT_KINDS)[number];

export function todayInTimezone(tz: string = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
