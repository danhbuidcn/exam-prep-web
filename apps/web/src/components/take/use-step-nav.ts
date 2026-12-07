"use client";

import { useCallback, useEffect, useReducer } from "react";

/** Where the learner is in a multi-step flow. `max` = furthest step reached; steps up to it stay reviewable. */
export type StepNavState = { index: number; max: number };
type Action = { type: "next" | "back" } | { type: "goTo"; index: number };

export function stepNavReducer(total: number, state: StepNavState, action: Action): StepNavState {
  switch (action.type) {
    case "next": {
      const index = Math.min(total - 1, state.index + 1);
      return index === state.index ? state : { index, max: Math.max(state.max, index) };
    }
    case "back":
      return state.index === 0 ? state : { ...state, index: state.index - 1 };
    case "goTo":
      return action.index < 0 || action.index > state.max || action.index === state.index ? state : { ...state, index: action.index };
  }
}

/** Shared history for step-by-step flows: forward, back (button, Alt+←), jump to a reached step. */
export function useStepNav(total: number, initial = 0) {
  const [state, dispatch] = useReducer((s: StepNavState, a: Action) => stepNavReducer(total, s, a), { index: initial, max: initial });
  const next = useCallback(() => dispatch({ type: "next" }), []);
  const back = useCallback(() => dispatch({ type: "back" }), []);
  const goTo = useCallback((index: number) => dispatch({ type: "goTo", index }), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        dispatch({ type: "back" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return { ...state, next, back, goTo };
}
