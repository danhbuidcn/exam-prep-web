import { legalEn } from "./en/legal";
import type { LegalDocuments } from "./legal-types";
import { legalVi } from "./vi/legal";

export type * from "./legal-types";

export const LEGAL_UPDATED = "05/11/2026";

export function legalContent(locale: "vi" | "en"): LegalDocuments {
  return locale === "en" ? legalEn : legalVi;
}
