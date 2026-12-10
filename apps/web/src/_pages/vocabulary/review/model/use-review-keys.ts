"use client";

import { useEffect } from "react";
import type { SessionStep } from "@/features/vocabulary";
import { isTyping, RATINGS, type Rating, type ReviewFeedback } from "./review-queue";

type KeyState = {
  step: SessionStep | undefined;
  feedback: ReviewFeedback | null;
  flipped: boolean;
  pending: boolean;
  modeOpen: boolean;
  next: () => void;
  setFlipped: (value: boolean) => void;
  pick: (index: number) => void;
  answer: (rating: Rating, opts: { correct: boolean }) => Promise<void>;
};

export function useReviewKeys({ step, feedback, flipped, pending, modeOpen, next, setFlipped, pick, answer }: KeyState) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!step || modeOpen || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Enter" && (feedback || step.exercise === "intro") && !(isTyping(e.target) && !feedback)) {
        if (e.target instanceof HTMLButtonElement) return;
        e.preventDefault();
        next();
        return;
      }
      if (isTyping(e.target)) return;
      if (step.exercise === "flip" && !flipped && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        setFlipped(true);
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= 4 && !feedback) {
        if (step.exercise === "choice") pick(n - 1);
        if (step.exercise === "flip" && flipped && !pending) void answer(RATINGS[n - 1], { correct: n > 1 });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, feedback, flipped, pending, modeOpen, next, setFlipped, pick, answer]);
}
