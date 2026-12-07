"use client";

import { useCallback, useEffect } from "react";
import { useSavedState } from "./saved-state";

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

/**
 * Shared history for step-by-step flows: forward, back (button, Alt+←), jump to a reached step.
 * Inside a `SavedScope` the place is kept across a reload; `ready` turns true once it is restored.
 */
export function useStepNav(total: number, initial = 0) {
  const [state, setState, ready] = useSavedState<StepNavState>("nav", { index: initial, max: initial }, (saved): saved is StepNavState => {
    const s = saved as Partial<StepNavState> | undefined;
    return Number.isInteger(s?.index) && Number.isInteger(s?.max) && s!.index! >= 0 && s!.index! <= s!.max! && s!.max! < total;
  });
  const dispatch = useCallback((action: Action) => setState((current) => stepNavReducer(total, current, action)), [setState, total]);
  const next = useCallback(() => dispatch({ type: "next" }), [dispatch]);
  const back = useCallback(() => dispatch({ type: "back" }), [dispatch]);
  const goTo = useCallback((index: number) => dispatch({ type: "goTo", index }), [dispatch]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        dispatch({ type: "back" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch]);

  return { ...state, ready, next, back, goTo };
}
