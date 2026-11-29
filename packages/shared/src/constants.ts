export const DEFAULT_TIMEZONE = "Asia/Ho_Chi_Minh";
/** Version of the Terms and Privacy Policy texts; stored with each consent. */
export const POLICY_VERSION = "2026-11";
export const CONSENT_KINDS = ["terms", "voice"] as const;
export type ConsentKind = (typeof CONSENT_KINDS)[number];

// Lives here, not in profile.ts: profile.ts builds zod schemas, which a client component would otherwise pull in (~24 KB gzip).
export function todayInTimezone(tz: string = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
