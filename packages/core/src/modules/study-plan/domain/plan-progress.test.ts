import { describe, expect, it } from "vitest";
import { completedTasks, emptyActivity, type OpenTask } from "./completion";
import { planMasteryOf } from "./mastery";
import { pickPart, weakestType, type PartCandidate } from "./pick-content";

describe("mastery", () => {
  it("starts W 5.0 at round band 5.5 and masters Opinion after 2 graded 5.5", () => {
    const empty = planMasteryOf("wt2", 5.0, 7, []);
    expect(empty.band).toBe(5.5);
    expect(empty.current).toBe("opinion");
    expect(empty.types.every((t) => t.passes === 0)).toBe(true);
    const graded = [5.5, 6].map((band, i) => ({ group: "wt2" as const, taskType: "opinion", band, gradedAt: `2026-11-0${i + 1}` }));
    const state = planMasteryOf("wt2", 5.0, 7, graded);
    expect(state.types[0].status).toBe("done");
    expect(state.current).toBe("discussion");
  });

  it("says the target is reached when the round band passes it", () => {
    expect(planMasteryOf("sp2", 7, 7, []).reachedTarget).toBe(true);
  });
});

describe("pick content", () => {
  it("prefers the type with the lowest share correct (≥ 5 questions)", () => {
    const stats = [
      { type: "tfng", skill: "reading" as const, questions: 10, correct: 4, seconds: 0 },
      { type: "mcq", skill: "reading" as const, questions: 10, correct: 8, seconds: 0 },
      { type: "matching", skill: "reading" as const, questions: 3, correct: 0, seconds: 0 },
    ];
    expect(weakestType(stats, [])).toBe("tfng");
    expect(weakestType([stats[2]], [])).toBe("matching");
    expect(weakestType([], ["mcq", "tfng"])).toBe("mcq");
  });

  it("skips parts done in the last 30 days and prefers the weak type", () => {
    const parts: PartCandidate[] = [
      { testId: "a", title: "A", partNumber: 1, types: { mcq: 5 } },
      { testId: "a", title: "A", partNumber: 2, types: { tfng: 5 } },
      { testId: "b", title: "B", partNumber: 1, types: { tfng: 5 } },
    ];
    const lastDone = new Map([["a:2", "2026-11-01"]]);
    const options = { lastDone, today: "2026-11-11", weakType: "tfng", preferred: [1], exclude: new Set<string>() };
    expect(pickPart(parts, options)?.testId).toBe("b");
    const allRecent = new Map([
      ["a:1", "2026-11-05"],
      ["a:2", "2026-11-01"],
      ["b:1", "2026-11-03"],
    ]);
    expect(pickPart(parts, { ...options, lastDone: allRecent })).toMatchObject({ testId: "a", partNumber: 2 });
  });
});

describe("completion", () => {
  const task = (id: string, day: string, kind: OpenTask["kind"], extra: Partial<OpenTask> = {}): OpenTask => ({
    id,
    day,
    kind,
    skill: null,
    contentRef: null,
    optional: false,
    doneDay: null,
    ...extra,
  });

  it("marks today's task done from today's activity", () => {
    const tasks = [task("1", "2026-11-11", "vocab_review"), task("2", "2026-11-11", "reading", { skill: "r" })];
    const activity = new Map([["2026-11-11", { ...emptyActivity(), vocabSessions: 1 }]]);
    expect(completedTasks(tasks, activity, "2026-11-11")).toEqual([{ id: "1", day: "2026-11-11" }]);
  });

  it("uses what is left today for yesterday's missed task, once", () => {
    const tasks = [task("y", "2026-11-10", "vocab_review"), task("t", "2026-11-11", "vocab_review")];
    const two = new Map([["2026-11-11", { ...emptyActivity(), vocabSessions: 2 }]]);
    expect(completedTasks(tasks, two, "2026-11-11").map((d) => d.id)).toEqual(["t", "y"]);
    const one = new Map([["2026-11-11", { ...emptyActivity(), vocabSessions: 1 }]]);
    const again = completedTasks([{ ...tasks[0] }, { ...tasks[1], doneDay: "2026-11-11" }], one, "2026-11-11");
    expect(again).toEqual([]);
  });
});
