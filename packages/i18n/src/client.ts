import { hasMessages, registerMessages, type Locale } from "./core";
import type { Messages } from "./messages";
import { vi } from "./vi";
import { validationVi } from "./vi/validation";
import type { validationEn } from "./en/validation";

registerMessages("vi", vi);

let enLoad: Promise<void> | null = null;

export function loadLocale(locale: Locale): Promise<void> | null {
  if (locale === "vi" || hasMessages(locale)) return null;
  enLoad ??= Promise.all([import("./en"), import("./en/validation")]).then(([{ en }, validation]) => {
    const englishMessages: Messages<typeof vi> = en;
    registerMessages("en", englishMessages);
    validationMessages.en = validation.validationEn;
  });
  return enLoad;
}

export { t, toLocale, isMessageKey, type Locale, type MessageKey } from "./core";
export const validationMessages: { vi: typeof validationVi; en: typeof validationEn } = { vi: validationVi, en: validationVi };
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
