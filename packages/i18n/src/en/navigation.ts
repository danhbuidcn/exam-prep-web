import type { Messages } from "../messages";
import type { navigationVi } from "../vi/navigation";

export const navigationEn = {
  nav: {
    "irregular-verbs": "Irregular verbs",
    dashboard: "Dashboard",
    tutor: "AI Tutor",
    plan: "Road",
    "mock-tests": "Mock Tests",
    feedback: "Feedback",
    "error-log": "Error Log",
    stats: "Statistics",
    lessons: "Lessons",
    grammar: "Grammar",
    vocab: "Vocabulary",
    dictation: "Dictation",
    impromptu: "Impromptu",
    shadowing: "Shadowing",
    pronunciation: "Pronunciation",
    tools: "Tools",
    samples: "Samples",
    parts: "Part Practice",
    writing: "Writing",
    speaking: "Speaking",
    courses: "Courses",
    progress: "Progress",
  },
  menu: {
    label: "Menu",
    today: "Today",
    practice: "Practice",
    me: "Me",
  },
  mainNav: "Main navigation",
  hideSidebar: "Hide navigation",
  showSidebar: "Show navigation",
  notFoundTitle: "Page not found",
  notFoundBody: "The link may be old or mistyped. Go back to your roadmap to keep learning.",
  notFoundHome: "Back to roadmap",
  status: {
    today: "Today {done}/{total} tasks",
    toBand: "To band {band} · {pct}%",
    noTasks: "Today",
  },
  me: {
    title: "Me",
  },
} satisfies Messages<typeof navigationVi>;
