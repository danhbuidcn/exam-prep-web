export type BadgeState = {
  streak: number;
  level: number;
  cards: number;
  tests: number;
  bandReached: boolean;
};

export const BADGES: Record<string, { title: string; earned: (s: BadgeState) => boolean }> = {
  streak_3: { title: "3-day streak", earned: (s) => s.streak >= 3 },
  streak_7: { title: "7-day streak", earned: (s) => s.streak >= 7 },
  streak_14: { title: "14-day streak", earned: (s) => s.streak >= 14 },
  streak_30: { title: "30-day streak", earned: (s) => s.streak >= 30 },
  streak_60: { title: "60-day streak", earned: (s) => s.streak >= 60 },
  streak_100: { title: "100-day streak", earned: (s) => s.streak >= 100 },
  level_5: { title: "Level 5", earned: (s) => s.level >= 5 },
  level_10: { title: "Level 10", earned: (s) => s.level >= 10 },
  level_25: { title: "Level 25", earned: (s) => s.level >= 25 },
  level_50: { title: "Level 50", earned: (s) => s.level >= 50 },
  cards_100: { title: "100 cards learned", earned: (s) => s.cards >= 100 },
  cards_500: { title: "500 cards learned", earned: (s) => s.cards >= 500 },
  cards_1000: { title: "1000 cards learned", earned: (s) => s.cards >= 1000 },
  first_test: { title: "First full test", earned: (s) => s.tests >= 1 },
  target_reached: { title: "Target band reached", earned: (s) => s.bandReached },
};

export function newlyEarned(state: BadgeState, owned: string[]): string[] {
  return Object.entries(BADGES)
    .filter(([code, b]) => !owned.includes(code) && b.earned(state))
    .map(([code]) => code);
}
