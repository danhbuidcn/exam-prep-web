import type { Messages } from "../messages";
import type { diagnosticVi } from "../vi/diagnostic";

export const diagnosticEn = {
  "diag.title": "Find your starting band",
  "diag.lead": "About 10 minutes · adapts to you · updates your plan right away",
  "diag.steps": "3 Reading parts → 3 Listening parts. No timer, no right/wrong shown.",
  "diag.warn": "Do it in one go — reloading the page starts over.",
  "diag.start": "Start",
  "diag.selfReport": "Enter my band",
  "diag.exit": "Exit",
  "diag.finding": "Finding your level",
  "diag.testlet": "{skill} · Testlet {n}/3",
  "diag.next": "Next",
  "diag.answerOne": "Answer at least 1 question to go on.",
  "diag.loading": "Loading…",
  "diag.failed": "Could not load. Try again.",
  "diag.resultTitle": "Result",
  "diag.estimate": "Estimate",
  "diag.resultNote": "A quick estimate from short parts. A graded mock exam is always more accurate.",
  "diag.fourSkills": "Complete all 4 skills",
  "diag.fourSkillsBody": "Writing Task 2 and Speaking Parts 1–3 with AI grading come with the Writing and Speaking screens.",
  "diag.retake": "Retake",
  "diag.update": "Update my plan",
  "diag.skipped": "No {skill} tests yet, skipped.",
  "diag.noBand": "—",
} satisfies Messages<typeof diagnosticVi>;
