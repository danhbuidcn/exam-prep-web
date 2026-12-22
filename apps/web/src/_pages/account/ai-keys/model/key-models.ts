export type KeyProvider = "gemini" | "openai" | "claude" | "other";
export type KeyView = { id: string; provider: KeyProvider; model: string; baseUrl: string | null; last4: string; active: boolean };

export const MAX_KEYS = 5;
export const PROVIDERS: KeyProvider[] = ["gemini", "openai", "claude", "other"];

// Suggested models per provider; the user can also type any name.
export const MODELS: Record<KeyProvider, string[]> = {
  gemini: ["gemini-2.5-flash", "gemini-2.5-pro"],
  openai: ["gpt-4o-mini", "gpt-4o"],
  claude: ["claude-haiku-4-5", "claude-sonnet-4-5"],
  other: [],
};

export type KeyDraft = { provider: KeyProvider; model: string; baseUrl: string; key: string };

// Returns an i18n error key, or null when the draft can be sent.
export function validateKeyDraft(d: KeyDraft): string | null {
  if (d.key.trim().length < 8) return "aiKeys.errKey";
  if (!d.model.trim()) return "aiKeys.errModel";
  if (d.provider === "other" && !/^https:\/\/\S+$/i.test(d.baseUrl.trim())) return "aiKeys.errUrl";
  return null;
}
