import type { Messages } from "../messages";
import type { topicsVi } from "../vi/topics";

export const topicsEn = {
  topics: {
    title: "Daily",
    lead: "Listen and speak about everyday topics with simple sentences. Independent of the road map.",
    search: "Search topics…",
    empty: "No topics match",
    sentences: "{n} sentences",
    start: "Practise",
    group: {
      "basics": "Basics",
      "daily-life": "Daily life",
      "home": "Home",
      "people": "People",
      "food": "Food",
      "health": "Health",
      "work": "Work",
      "travel": "Travel",
      "shopping": "Shopping",
      "transport": "Transport",
      "animals": "Animals",
      "events": "Events",
      "weather": "Weather",
      "places": "Places",
      "school": "School",
      "services": "Services",
      "technology": "Technology",
      "leisure": "Leisure",
      "communication": "Communication",
    },
  },
} satisfies Messages<typeof topicsVi>;
