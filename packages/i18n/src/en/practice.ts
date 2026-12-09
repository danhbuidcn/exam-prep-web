import type { Messages } from "../messages";
import type { practiceVi } from "../vi/practice";

export const practiceEn = {
  practice: {
    desc: {
      "irregular-verbs": "V1 – V2 – V3 by pattern, with typing practice",
      dictation: "Listen, then type each sentence",
      shadowing: "Speak along with native audio",
      pronunciation: "44 sounds, stress, connected speech",
      impromptu: "Speak on a topic now, AI scores it",
      feedback: "AI feedback on writing and speaking",
      grammar: "Grammar in order, with exercises",
      vocab: "Word groups, roots, spaced review",
      tools: "Band calculators, AI writing tools",
      samples: "High-band answers to learn from",
      "mock-tests": "Full four-skill tests with a band",
      "error-log": "Questions you missed, to redo",
      lessons: "The AI tutor teaches you part by part",
    },
    group: {
      l: "Listening",
      s: "Speaking",
      w: "Reading · Writing",
      r: "Exams and mistakes",
      ls: "Listening · Speaking",
    },
    title: "Practice",
  },
  retry: {
    wrong: "Not right yet.",
    hint: "Try once more, or see the answer.",
    again: "Try again",
    show: "See the answer",
    late: "Right on the retry (the score keeps your first answer).",
  },
} satisfies Messages<typeof practiceVi>;
