import type { Messages } from "../messages";
import type { dashboardVi } from "../vi/dashboard";

export const dashboardEn = {
  dashboard: {
    hello: "Hi {name}",
    helloAnon: "Hi there",
    daysToExam: "{n} days to your exam",
    streak: "Streak",
    streakDays: "{n} days",
    band: "Predicted → target band",
    seeStats: "See statistics",
    later: "Later",
    tipPlacementTitle: "Find your starting band",
    tipPlacementBody: "About 10 minutes of Reading + Listening that adapts to you. Your plan updates right away.",
    tipFoundationTitle: "Build the basics first",
    tipFoundationBody: "Basic grammar → Vocabulary → Dictation. When ready, try one part of a test.",
    tipFoundationTry: "Try one part of a test",
  },
} satisfies Messages<typeof dashboardVi>;
