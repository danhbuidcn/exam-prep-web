import type { Messages } from "../messages";
import type { dashboardVi } from "../vi/dashboard";

export const dashboardEn = {
  "dash.hello": "Hi {name}",
  "dash.helloAnon": "Hi there",
  "dash.daysToExam": "{n} days to your exam",
  "dash.streak": "Streak",
  "dash.streakDays": "{n} days",
  "dash.band": "Predicted → target band",
  "dash.seeStats": "See statistics",
  "dash.later": "Later",
  "dash.tipPlacementTitle": "Find your starting band",
  "dash.tipPlacementBody": "About 10 minutes of Reading + Listening that adapts to you. Your plan updates right away.",
  "dash.tipFoundationTitle": "Build the basics first",
  "dash.tipFoundationBody": "Basic grammar → Vocabulary → Dictation. When ready, try one part of a test.",
  "dash.tipFoundationTry": "Try one part of a test",
} satisfies Messages<typeof dashboardVi>;
