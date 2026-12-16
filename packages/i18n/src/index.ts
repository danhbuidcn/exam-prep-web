import { en } from "./en";
import { validationEn } from "./en/validation";
import { registerMessages, type Locale } from "./core";
import type { Messages } from "./messages";
import { vi } from "./vi";
import { validationVi } from "./vi/validation";

const englishMessages: Messages<typeof vi> = en;
registerMessages("vi", vi);
registerMessages("en", englishMessages);

export const loadLocale: (locale: Locale) => Promise<void> | null = () => null;

export { t, toLocale, isMessageKey, type Locale, type MessageKey } from "./core";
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
