import { en } from "./en";
import { validationEn } from "./en/validation";
import type { Messages } from "./messages";
import { vi } from "./vi";
import { validationVi } from "./vi/validation";

export type Locale = "vi" | "en";

export const toLocale = (value: string): Locale => (value === "en" ? "en" : "vi");

const dict: { vi: typeof vi; en: Messages<typeof vi> } = { vi, en };

export type MessageKey = keyof typeof vi;
export const isMessageKey = (value: string): value is MessageKey => value in vi;

export function t(locale: Locale, key: MessageKey | string): string {
  return isMessageKey(key) ? dict[locale][key] : key;
}

export const validationMessages = { vi: validationVi, en: validationEn };
export type ValidationCode = keyof typeof validationVi;
export type { Messages };
