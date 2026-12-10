export type LegalKind = "terms" | "privacy";
export type LegalDocument = { title: string; sections: { title: string; lines: string[] }[] };
export type LegalDocuments = Record<LegalKind, LegalDocument>;
