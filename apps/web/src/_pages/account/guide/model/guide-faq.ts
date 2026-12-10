import { guideContent, type FaqGroup } from "@exam-prep/i18n";
import type { GuideLocale } from "./guide-articles";

export type { FaqGroup, FaqItem } from "@exam-prep/i18n";

export function faqGroups(locale: GuideLocale): FaqGroup[] {
  return guideContent(locale).faq;
}
