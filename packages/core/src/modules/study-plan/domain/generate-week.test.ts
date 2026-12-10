import { describe, expect, it } from "vitest";
import { addDays } from "./dates";
import { generateWeek, restDays, type WeekInput } from "./generate-week";
import { AVAILABLE_KINDS } from "./week-template";

describe("generateWeek", () => {
  const base: WeekInput = {
    weekStart: "2026-11-09",
    tier: "foundation",
    minutesPerDay: 120,
    daysPerWeek: 7,
    focusSkill: "l",
    nearSkill: "r",
    isExtension: false,
    examDays: [],
    available: AVAILABLE_KINDS,
  };
  const required = (tasks: ReturnType<typeof generateWeek>, day: string) =>
    tasks.filter((t) => t.day === day && !t.optional).reduce((sum, t) => sum + t.minutes, 0);

  it("fills 96–120 required minutes Monday to Saturday at 120 minutes a day", () => {
    for (const tier of ["pre", "foundation", "format", "precision"] as const) {
      const tasks = generateWeek({ ...base, tier });
      for (let i = 0; i < 6; i++) {
        const minutes = required(tasks, addDays(base.weekStart, i));
        expect(minutes, `${tier} day ${i}`).toBeGreaterThanOrEqual(96);
        expect(minutes, `${tier} day ${i}`).toBeLessThanOrEqual(120);
      }
    }
  });

  it("moves what does not fit in 60 minutes to optional", () => {
    const tasks = generateWeek({ ...base, minutesPerDay: 60 });
    expect(required(tasks, "2026-11-09")).toBeLessThanOrEqual(60);
    expect(tasks.some((t) => t.day === "2026-11-09" && t.optional)).toBe(true);
  });

  it("rests on Saturday then Thursday at 5 days a week", () => {
    expect(restDays(5)).toEqual([5, 3]);
    const tasks = generateWeek({ ...base, daysPerWeek: 5 });
    expect(tasks.some((t) => t.day === "2026-11-14")).toBe(false);
    expect(tasks.some((t) => t.day === "2026-11-12")).toBe(false);
    expect(tasks.some((t) => t.day === "2026-11-15")).toBe(true);
  });

  it("always has tasks, replacing the ones with no screen", () => {
    const tasks = generateWeek({ ...base, tier: "precision" });
    for (const day of [0, 1, 2, 4, 5, 6].map((i) => addDays(base.weekStart, i))) expect(tasks.some((t) => t.day === day)).toBe(true);
    expect(tasks.every((t) => AVAILABLE_KINDS.includes(t.kind))).toBe(true);
  });

  it("moves 2 tasks of the near skill to the focus skill (3 in an extension week)", () => {
    const format = { ...base, tier: "format" as const };
    const count = (input: WeekInput) => generateWeek(input).filter((t) => t.kind === "reading").length;
    const none = count({ ...format, nearSkill: null });
    expect(count(format)).toBe(none - 2);
    expect(count({ ...format, isExtension: true })).toBe(none - 3);
  });

  it("splits the Sunday check into reading and listening, or a full exam on milestone Sundays", () => {
    const format = { ...base, tier: "format" as const };
    const sunday = generateWeek(format).filter((t) => t.day === "2026-11-15");
    expect(sunday.filter((t) => t.kind === "weekly_check").map((t) => [t.skill, t.minutes])).toEqual([
      ["r", 25],
      ["l", 45],
    ]);
    const exam = generateWeek({ ...format, examDays: ["2026-11-15"] }).filter((t) => t.day === "2026-11-15");
    expect(exam.some((t) => t.kind === "milestone_check" && !t.optional)).toBe(true);
  });

  describe("pre-IELTS and foundation weeks (F6 2026-11-20)", () => {
    const ALL = [
      ...AVAILABLE_KINDS,
      "listening_graded",
      "reading_graded",
      "writing_sentence",
      "writing_paragraph",
      "speaking",
      "pronunciation",
      "shadowing",
      "foundation_check",
    ] as WeekInput["available"];
    const IELTS = ["reading", "listening", "writing_t1", "writing_t2", "weekly_check"];
    const kindsOf = (tasks: ReturnType<typeof generateWeek>, day: string) => tasks.filter((t) => t.day === day).map((t) => t.kind);

    it("never plans an IELTS question type, even when replacing or padding", () => {
      for (const tier of ["pre", "foundation"] as const) {
        for (const available of [AVAILABLE_KINDS, ALL]) {
          for (const focusSkill of ["r", "l", "w", "s"] as const) {
            const tasks = generateWeek({ ...base, tier, available, focusSkill, nearSkill: "r" });
            for (const task of tasks) expect(IELTS, `${tier} ${focusSkill} ${task.kind}`).not.toContain(task.kind);
          }
        }
      }
    });

    it("foundation Monday follows the new table: graded listening, short writing, pronunciation", () => {
      const tasks = generateWeek({ ...base, available: ALL, nearSkill: null });
      expect(kindsOf(tasks, "2026-11-09")).toEqual([
        "vocab_review",
        "vocab_new",
        "grammar",
        "speaking",
        "listening_graded",
        "writing_sentence",
        "pronunciation",
      ]);
      expect(kindsOf(tasks, "2026-11-10")).toEqual(expect.arrayContaining(["reading_graded", "shadowing", "dictation"]));
      expect(kindsOf(tasks, "2026-11-15").slice(0, 2)).toEqual(["vocab_review", "foundation_check"]);
      const paragraph = generateWeek({ ...base, available: ALL, nearSkill: null, shortWriting: "writing_paragraph" });
      expect(kindsOf(paragraph, "2026-11-09")).toContain("writing_paragraph");
      expect(kindsOf(paragraph, "2026-11-09")).not.toContain("writing_sentence");
    });

    it("pre-IELTS Sunday: grammar gaps + easy reading and listening", () => {
      const tasks = generateWeek({ ...base, tier: "pre", available: ALL, nearSkill: null });
      expect(kindsOf(tasks, "2026-11-15").slice(0, 4)).toEqual(["vocab_review", "grammar_check", "reading_graded", "listening_graded"]);
      expect(kindsOf(tasks, "2026-11-09")).toEqual(expect.arrayContaining(["pronunciation", "shadowing", "listening_graded", "dictation"]));
    });

    it("the weak-skill swap only moves graded practice, speaking and short writing", () => {
      const tasks = generateWeek({ ...base, available: ALL, focusSkill: "l", nearSkill: "r" });
      const none = generateWeek({ ...base, available: ALL, focusSkill: "l", nearSkill: null });
      const count = (list: typeof tasks, kind: string) => list.filter((t) => t.kind === kind).length;
      expect(count(tasks, "reading_graded")).toBe(count(none, "reading_graded") - 2);
      expect(count(tasks, "listening_graded")).toBe(count(none, "listening_graded") + 2);
    });

    it("a milestone Sunday replaces the foundation check with the full exam", () => {
      const exam = generateWeek({ ...base, available: ALL, examDays: ["2026-11-15"] }).filter((t) => t.day === "2026-11-15");
      expect(exam.map((t) => t.kind).slice(0, 2)).toEqual(["vocab_review", "milestone_check"]);
      expect(exam.some((t) => t.kind === "foundation_check")).toBe(false);
    });
  });
});
