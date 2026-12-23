export type KeyProvider = "gemini" | "openai" | "claude" | "other";
export type KeyView = { id: string; provider: KeyProvider; model: string; baseUrl: string | null; last4: string; active: boolean };

export const MAX_KEYS = 5;
export const PROVIDERS: KeyProvider[] = ["gemini", "openai", "claude", "other"];

export const MODELS: Record<KeyProvider, string[]> = {
  gemini: ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"],
  openai: ["gpt-6-luna", "gpt-6.2-sol", "gpt-6.3-astra"],
  claude: ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"],
  other: [],
};

export type KeyDraft = { provider: KeyProvider; model: string; baseUrl: string; key: string };

export function validateKeyDraft(d: KeyDraft): string | null {
  if (d.key.trim().length < 8) return "aiKeys.errKey";
  if (!d.model.trim()) return "aiKeys.errModel";
  if (d.provider === "other" && !/^https:\/\/\S+$/i.test(d.baseUrl.trim())) return "aiKeys.errUrl";
  return null;
}
