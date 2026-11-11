// Spaced repetition (S3 F3) on top of ts-fsrs: 90% target recall, at most 365 days,
// no same-day learning steps (a new card answered "good" comes back after ≥ 1 day).
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from "ts-fsrs";

export type SrsRating = "again" | "hard" | "good" | "easy";
export type SrsDirection = "recognition" | "production";

/** One row of `srs_cards` (only the scheduling columns). */
export interface SrsCardState {
  state: string;
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  last_review: string | null;
}

const DAY = 24 * 60 * 60 * 1000;
const scheduler = fsrs(generatorParameters({ request_retention: 0.9, maximum_interval: 365, enable_short_term: false, enable_fuzz: false }));

const ratingOf: Record<SrsRating, Grade> = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy };
export const ratingNumber: Record<SrsRating, number> = { again: 1, hard: 2, good: 3, easy: 4 };
const stateName: Record<State, string> = { [State.New]: "new", [State.Learning]: "learning", [State.Review]: "review", [State.Relearning]: "relearning" };
const stateOf: Record<string, State> = { new: State.New, learning: State.Learning, review: State.Review, relearning: State.Relearning };

export function newCardState(now = new Date()): SrsCardState {
  return toRow(createEmptyCard(now));
}

function toCard(row: SrsCardState): Card {
  return {
    due: new Date(row.due),
    stability: row.stability,
    difficulty: row.difficulty,
    scheduled_days: row.scheduled_days,
    learning_steps: 0,
    reps: row.reps,
    lapses: row.lapses,
    state: stateOf[row.state] ?? State.New,
    last_review: row.last_review ? new Date(row.last_review) : undefined,
  };
}

/** `elapsed_days` (gone from ts-fsrs 6) = whole days since the previous review, kept for stats. */
function toRow(card: Card, previousReview: string | null = null): SrsCardState {
  return {
    state: stateName[card.state],
    due: card.due.toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days:
      previousReview && card.last_review
        ? Math.max(0, Math.floor((card.last_review.getTime() - new Date(previousReview).getTime()) / DAY))
        : 0,
    scheduled_days: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    last_review: card.last_review ? card.last_review.toISOString() : null,
  };
}

/**
 * Next state of a card after one answer.
 * `usedHint`: correct with a hint → due in exactly 1 day, stability and stage unchanged.
 */
export function reviewCard(row: SrsCardState, rating: SrsRating, now = new Date(), usedHint = false): SrsCardState {
  if (usedHint && rating !== "again") {
    return { ...row, due: new Date(now.getTime() + DAY).toISOString(), scheduled_days: 1, last_review: now.toISOString() };
  }
  return toRow(scheduler.next(toCard(row), now, ratingOf[rating]).card, row.last_review);
}

/** Whole days until the card is due again (for "Lần ôn tới: sau N ngày"). */
export function daysUntil(row: SrsCardState, now = new Date()): number {
  return Math.max(0, Math.round((new Date(row.due).getTime() - now.getTime()) / DAY));
}

export type MasteryStatus = "new" | "learning" | "mastered";

/** F1: mastered = every card is in review and scheduled ≥ 21 days; learning = has cards; new = no card. */
export function masteryOf(cards: Pick<SrsCardState, "state" | "scheduled_days">[]): MasteryStatus {
  if (cards.length === 0) return "new";
  return cards.every((c) => c.state === "review" && c.scheduled_days >= 21) ? "mastered" : "learning";
}
