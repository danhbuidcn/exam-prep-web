import { describe, expect, it } from "vitest";
import { BADGES, newlyEarned } from "./badges";

const base = { streak: 0, level: 1, cards: 0, tests: 0, bandReached: false };

describe("newlyEarned", () => {
  it("returns only badges not yet owned", () => {
    expect(newlyEarned({ ...base, streak: 7 }, ["streak_3"])).toEqual(["streak_7"]);
  });
  it("awards several thresholds at once", () => {
    expect(newlyEarned({ ...base, streak: 7 }, [])).toEqual(["streak_3", "streak_7"]);
  });
  it("covers level, cards, test and target badges", () => {
    expect(newlyEarned({ streak: 0, level: 10, cards: 500, tests: 1, bandReached: true }, [])).toEqual([
      "level_5",
      "level_10",
      "cards_100",
      "cards_500",
      "first_test",
      "target_reached",
    ]);
  });
  it("returns nothing for a fresh state", () => {
    expect(newlyEarned(base, [])).toEqual([]);
  });
  it("exposes all badge codes", () => {
    expect(Object.keys(BADGES)).toHaveLength(15);
  });
});
