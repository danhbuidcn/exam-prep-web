import { describe, expect, it } from "vitest";

import { stepNavReducer, type StepNavState } from "./use-step-nav";

const start: StepNavState = { index: 0, max: 0, justMoved: false };
const run = (state: StepNavState, ...types: ("next" | "back")[]) => types.reduce((s, type) => stepNavReducer(5, s, { type }), state);

describe("stepNavReducer", () => {
  it("moves forward, raises max and flags the undo toast", () => {
    expect(run(start, "next")).toEqual({ index: 1, max: 1, justMoved: true });
  });
  it("goes back without losing the furthest step, then forward again", () => {
    const s = run(start, "next", "next", "next", "back", "back");
    expect(s).toEqual({ index: 1, max: 3, justMoved: false });
    expect(run(s, "next").max).toBe(3);
  });
  it("does not go below 0 or past the last step", () => {
    expect(run(start, "back")).toBe(start);
    expect(run(start, "next", "next", "next", "next", "next").index).toBe(4);
  });
  it("jumps only to reached steps", () => {
    const s = run(start, "next", "next");
    expect(stepNavReducer(5, s, { type: "goTo", index: 0 }).index).toBe(0);
    expect(stepNavReducer(5, s, { type: "goTo", index: 4 })).toBe(s);
  });
});
