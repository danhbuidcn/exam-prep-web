import { validationMessages } from "@exam-prep/shared";
import { en } from "./en";
import type { Messages } from "./messages";
import { vi } from "./vi";

export type Locale = "vi" | "en";

export const toLocale = (value: string): Locale => (value === "en" ? "en" : "vi");

const viMessages = { ...validationMessages.vi, ...vi };
const enMessages: Messages<typeof viMessages> = { ...validationMessages.en, ...en };
const dict = { vi: viMessages, en: enMessages };

export type MessageKey = keyof typeof viMessages;
export const isMessageKey = (value: string): value is MessageKey => value in viMessages;

export function t(locale: Locale, key: MessageKey | string): string {
  return isMessageKey(key) ? dict[locale][key] : key;
}
