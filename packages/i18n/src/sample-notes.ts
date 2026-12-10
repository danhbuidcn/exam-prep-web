import { speakingSampleNotesEn } from "./en/sample-notes/speaking";
import { writingSampleNotesEn } from "./en/sample-notes/writing";
import type { SampleNotes } from "./sample-notes-types";
import { speakingSampleNotesVi } from "./vi/sample-notes/speaking";
import { writingSampleNotesVi } from "./vi/sample-notes/writing";

export type * from "./sample-notes-types";

const notes = {
  vi: { ...writingSampleNotesVi, ...speakingSampleNotesVi },
  en: { ...writingSampleNotesEn, ...speakingSampleNotesEn },
};

export function sampleNotes(locale: "vi" | "en"): Record<string, SampleNotes> {
  return notes[locale];
}
