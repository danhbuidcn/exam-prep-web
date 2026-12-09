import type { Messages } from "../messages";
import type { feedbackVi } from "../vi/feedback";

export const feedbackEn = {
  "s4.fbTitle": "Feedback",
  "s4.fbAll": "All",
  "s4.fbEmptyHint": "Nothing graded yet. Here are 2 samples.",
  "s4.doATest": "Take a test",
  "s4.more": "Show more",
  "s4.wsTab": "Writing & Speaking",
  "s4.wsSummary": "{n} repeated mistakes from {m} fixes",
  "s4.wsEmpty": "No Writing/Speaking mistakes recorded yet",
  "s4.times": "{n} times",
  "s4.lastSeen": "last {d}",
  "s4.practiceNow": "Practise now",
} satisfies Messages<typeof feedbackVi>;
