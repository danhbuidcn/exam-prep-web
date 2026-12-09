import { describe, expect, it } from "vitest";
import { daysUntil, masteryOf, newCardState, reviewCard } from "./srs";

const now = new Date("2026-11-11T08:00:00Z");
const later = (days: number) => new Date(now.getTime() + days * 86400000);

describe("reviewCard (FSRS)", () => {
  it("a new card answered good is due in at least 1 day", () => {
    const next = reviewCard(newCardState(now), "good", now);
    expect(daysUntil(next, now)).toBeGreaterThanOrEqual(1);
    expect(next.reps).toBe(1);
  });

  it("forgetting a review card adds 1 lapse", () => {
    let card = reviewCard(newCardState(now), "good", now);
    card = reviewCard(card, "good", later(3));
    expect(card.state).toBe("review");
    const forgot = reviewCard(card, "again", later(20));
    expect(forgot.lapses).toBe(card.lapses + 1);
  });

  it("a correct answer with a hint is due in exactly 1 day and does not move the stage", () => {
    const card = reviewCard(newCardState(now), "good", now);
    const hinted = reviewCard(card, "good", later(5), true);
    expect(new Date(hinted.due).getTime()).toBe(later(6).getTime());
    expect(hinted.stability).toBe(card.stability);
    expect(hinted.reps).toBe(card.reps);
    expect(hinted.state).toBe(card.state);
  });

  it("never schedules more than 365 days", () => {
    let card = newCardState(now);
    let t = now;
    for (let i = 0; i < 15; i++) {
      card = reviewCard(card, "easy", t);
      t = new Date(card.due);
    }
    expect(card.scheduled_days).toBeLessThanOrEqual(365);
  });
});

describe("masteryOf", () => {
  it("new / learning / mastered", () => {
    expect(masteryOf([])).toBe("new");
    expect(
      masteryOf([
        { state: "review", scheduled_days: 30 },
        { state: "learning", scheduled_days: 1 },
      ]),
    ).toBe("learning");
    expect(
      masteryOf([
        { state: "review", scheduled_days: 21 },
        { state: "review", scheduled_days: 40 },
      ]),
    ).toBe("mastered");
  });
});
