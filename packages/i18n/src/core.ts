import { flattenMessages } from "./merge";
import type { MessagePath, MessageTree } from "./messages";
import type { vi } from "./vi";

export type Locale = "vi" | "en";

export const toLocale = (value: string): Locale => (value === "en" ? "en" : "vi");

export type MessageKey = MessagePath<typeof vi>;

const flatMessages: Partial<Record<Locale, Record<string, string>>> = {};

export function registerMessages(locale: Locale, tree: MessageTree): void {
  flatMessages[locale] = flattenMessages(tree);
}

export const hasMessages = (locale: Locale): boolean => locale in flatMessages;

export const isMessageKey = (value: string): value is MessageKey => value in (flatMessages.vi ?? {});

export function t(locale: Locale, key: MessageKey | string): string {
  return flatMessages[locale]?.[key] ?? flatMessages.vi?.[key] ?? key;
}
