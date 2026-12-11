import type { Messages } from "../messages";
import type { diagnosticVi } from "../vi/diagnostic";

export const diagnosticEn = {
  diagnostic: {
    title: "Find your starting band",
    lead: "About 10 minutes · adapts to you · updates your plan right away",
    steps: "3 Reading parts → 3 Listening parts. No timer, no right/wrong shown.",
    warn: "Do it in one go — reloading the page starts over.",
    start: "Start",
    selfReport: "Enter my band",
    exit: "Exit",
    finding: "Finding your level",
    testlet: "{skill} · Testlet {n}/3",
    next: "Next",
    answerOne: "Answer at least 1 question to go on.",
    loading: "Loading…",
    failed: "Could not load. Try again.",
    resultTitle: "Result",
    estimate: "Estimate",
    resultNote: "A quick estimate from short parts. A graded mock exam is always more accurate.",
    fourSkills: "Complete all 4 skills",
    fourSkillsBody: "Writing Task 2 and Speaking Parts 1–3 with AI grading come with the Writing and Speaking screens.",
    retake: "Retake",
    update: "Update my plan",
    skipped: "No {skill} tests yet, skipped.",
    noBand: "—",
  },
} satisfies Messages<typeof diagnosticVi>;
