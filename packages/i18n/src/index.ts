import { en } from "./en";
import { validationEn } from "./en/validation";
import { flattenMessages } from "./merge";
import type { MessagePath, Messages } from "./messages";
import { vi } from "./vi";
import { validationVi } from "./vi/validation";

export type Locale = "vi" | "en";

export const toLocale = (value: string): Locale => (value === "en" ? "en" : "vi");

const englishMessages: Messages<typeof vi> = en;
const flatMessages = { vi: flattenMessages(vi), en: flattenMessages(englishMessages) };

export type MessageKey = MessagePath<typeof vi>;
export const isMessageKey = (value: string): value is MessageKey => value in flatMessages.vi;

export function t(locale: Locale, key: MessageKey | string): string {
  return flatMessages[locale][key] ?? key;
}

export const validationMessages = { vi: validationVi, en: validationEn };
export type ValidationCode = keyof typeof validationVi;
export type { Messages };
export { guideContent } from "./guide-content";
export type * from "./guide-types";
export { LEGAL_UPDATED, legalContent } from "./legal-content";
export type * from "./legal-types";
export { lessonContent } from "./lesson-content";
export type * from "./lesson-types";
export { sampleNotes } from "./sample-notes";
export type * from "./sample-notes-types";
export { demoAiText } from "./demo-ai";
export type * from "./demo-ai-types";
