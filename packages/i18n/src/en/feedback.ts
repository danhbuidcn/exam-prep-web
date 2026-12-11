import type { Messages } from "../messages";
import type { feedbackVi } from "../vi/feedback";

export const feedbackEn = {
  writingSpeaking: {
    fbTitle: "Feedback",
    fbAll: "All",
    fbEmptyHint: "Nothing graded yet. Here are 2 samples.",
    doATest: "Take a test",
    more: "Show more",
    wsTab: "Writing & Speaking",
    wsSummary: "{n} repeated mistakes from {m} fixes",
    wsEmpty: "No Writing/Speaking mistakes recorded yet",
    times: "{n} times",
    lastSeen: "last {d}",
    practiceNow: "Practise now",
  },
} satisfies Messages<typeof feedbackVi>;
