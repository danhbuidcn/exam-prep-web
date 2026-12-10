import { guideContentEn } from "./en/guide-content";
import type { GuideContent } from "./guide-types";
import { guideContentVi } from "./vi/guide-content";

export type * from "./guide-types";

export function guideContent(locale: "vi" | "en"): GuideContent {
  return locale === "en" ? guideContentEn : guideContentVi;
}
