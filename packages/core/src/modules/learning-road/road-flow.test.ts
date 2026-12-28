import { describe, expect, it } from "vitest";
import type { PlanProfile } from "../study-plan";
import { isDayItemDone, markDayItemDone, readRoadToday } from "./application/road-days";
import type { RoadPorts, RoadSources } from "./application/road-ports";
import { finishUnitExam } from "./application/unit-exam";
import { dayItemKey } from "./domain/days";
import type { DoneRow, RoadRepository, UnitExamRow } from "./domain/road-repository";

const profile = {
  timezone: "Asia/Ho_Chi_Minh",
  roadStartDay: 1,
  currentBand: 4,
  roadPace: null,
  module: "academic",
} as unknown as PlanProfile;

function memoryPorts(pron: { step_code: string; passed_at: string }[] = []) {
  const done: DoneRow[] = [];
  const exams = new Map<string, UnitExamRow & { score?: number }>();
  const startDays: number[] = [];
  const road = {
    doneDayItems: async () => done,
    markDone: async (_: string, key: string) => void done.push({ item_key: key, done_at: "2026-12-10T03:00:00Z" }),
    passedMilestones: async () => [],
    passedUnitExams: async () => [],
    passedPronSteps: async () => pron,
    saveStartDay: async (_: string, day: number) => void startDays.push(day),
    findUnitExam: async (id: string) => exams.get(id) ?? null,
    gradeUnitExam: async (id: string, grade: { score: number }, at: string) => {
      const exam = exams.get(id);
      if (!exam || exam.finished_at) return false;
      Object.assign(exam, { ...grade, finished_at: at });
      return true;
    },
  } as Partial<RoadRepository> as RoadRepository;
  const failing = async () => {
    throw new Error("not available");
  };
  const sources = new Proxy(
    { planProfile: async () => profile },
    { get: (target, key) => (target as Record<string, unknown>)[key as string] ?? failing },
  );
  const ports: RoadPorts = {
    road,
    words: { groupWordIds: async () => [], words: async () => [] },
    sources: sources as unknown as RoadSources,
    userId: "u1",
    now: () => new Date("2026-12-10T05:00:00Z"),
  };
  return { ports, done, exams };
}

describe("learning road", () => {
  it("counts a pronunciation step passed outside the road as that day's item", async () => {
    const { ports, done } = memoryPorts([{ step_code: "s0-1", passed_at: "2026-12-09T03:00:00Z" }]);
    const today = await readRoadToday(ports);
    expect(today.day).toBe(2);
    expect((await markDayItemDone(ports, dayItemKey(1, 0))).alreadyDone).toBe(true);
    expect(done).toHaveLength(0);
  });

  it("marks an open day item once and refuses a day that is not open yet", async () => {
    const { ports, done } = memoryPorts();
    const first = await markDayItemDone(ports, dayItemKey(1, 0));
    expect([first.alreadyDone, first.firstToday]).toEqual([false, true]);
    expect((await markDayItemDone(ports, dayItemKey(1, 0))).alreadyDone).toBe(true);
    expect(done).toHaveLength(1);
    await expect(markDayItemDone(ports, dayItemKey(30, 0))).rejects.toMatchObject({ code: "day_not_open" });
  });

  it("says whether a day item is done", async () => {
    const { ports } = memoryPorts();
    expect(await isDayItemDone(ports, dayItemKey(1, 0))).toBe(false);
    await markDayItemDone(ports, dayItemKey(1, 0));
    expect(await isDayItemDone(ports, dayItemKey(1, 0))).toBe(true);
  });

  it("shows today with links even when other modules are unavailable", async () => {
    const { ports } = memoryPorts();
    const today = await readRoadToday(ports);
    expect(today.day).toBe(1);
  });

  it("grades a unit exam once", async () => {
    const { ports, exams } = memoryPorts();
    exams.set("e1", {
      unit: 1,
      finished_at: null,
      questions: [{ id: "q", kind: "vocab", prompt: "p", options: ["a", "b"], answer: 1 }] as never,
    });
    const result = await finishUnitExam(ports, "e1", [1]);
    expect([result.score, result.unit]).toEqual([1, 1]);
    await expect(finishUnitExam(ports, "e1", [1])).rejects.toMatchObject({ code: "exam_already_graded" });
  });
});
