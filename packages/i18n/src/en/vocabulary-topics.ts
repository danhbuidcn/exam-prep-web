import type { Messages } from "../messages";
import type { vocabularyTopicsVi } from "../vi/vocabulary-topics";

export const vocabularyTopicsEn = {
  topic: {
    family: "Family",
    education: "Education",
    work: "Work",
    health: "Health",
    environment: "Environment",
    technology: "Technology",
    travel: "Travel",
    food: "Food",
    shopping: "Shopping",
    sports: "Sports",
    home: "Home",
    society: "Society",
    general: "General",
  },
} satisfies Messages<typeof vocabularyTopicsVi>;
