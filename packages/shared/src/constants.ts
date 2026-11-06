export const DEFAULT_TIMEZONE = "Asia/Ho_Chi_Minh";
/** Version of the Terms and Privacy Policy texts; stored with each consent. */
export const POLICY_VERSION = "2026-11";
export const CONSENT_KINDS = ["terms", "voice"] as const;
export type ConsentKind = (typeof CONSENT_KINDS)[number];
