import { describe, expect, it } from "vitest";
import { finishPronunciationAttempt, readLastPronunciationResult } from "./application/finish-pronunciation";
import { answerPronunciationItem, sayPronunciationItem, startPronunciationAttempt } from "./application/practice-pronunciation";
import type { PronunciationPorts } from "./application/pronunciation-ports";
import { readPronunciationPath } from "./application/read-pronunciation-path";
import type { PronItem } from "./domain/grade";
import type { PronProgressRow } from "./domain/path";
import { buildContent, type MistakeRow } from "./domain/pronunciation-content";
import type { AttemptRow, ItemRow, StepRow } from "./domain/pronunciation-types";

const step = (code: string, stepNo: number, kind: StepRow["kind"]): StepRow => ({
  id: code,
  version: 1,
  unit_no: 0,
  step_no: stepNo,
  code,
  kind,
  title_vi: code,
  title_en: code,
  minutes: 3,
  cards: [],
  item_types: ["silent", "say"],
  item_count: 2,
});

const item = (id: string, stepCode: string, body: PronItem): ItemRow => ({
  id,
  step_id: stepCode,
  step_code: stepCode,
  position: 1,
  type: body.type,
  body,
  audio_path: null,
});

const content = buildContent(
  [{ id: "u0", unit_no: 0, name_vi: "Âm", name_en: "Sounds" }],
  [step("u0-1", 1, "learn"), step("u0-2", 2, "check")],
  [
    item("i1", "u0-1", { type: "silent", why: "", word: "knee", silent: [0] }),
    item("i2", "u0-1", { type: "say", why: "", word: "knee" }),
    item("i3", "u0-2", { type: "silent", why: "", word: "lamb", silent: [3] }),
  ],
);

function memoryPorts(heard: string | null) {
  const progress: (PronProgressRow & { tries: number })[] = [];
  const mistakes: MistakeRow[] = [];
  const attempts: AttemptRow[] = [];
  const ports: PronunciationPorts = {
    userId: "u1",
    now: () => new Date("2026-12-10T00:00:00Z"),
    content: { content: async () => content, audioUrl: (path) => (path ? `audio:${path}` : null) },
    speech: { hear: async () => (heard === null ? null : { heard, score: 90 }) },
    progress: {
      list: async () => progress,
      find: async (_, code) => progress.find((row) => row.step_code === code) ?? null,
      save: async (_, saved, row) => {
        const index = progress.findIndex((old) => old.step_code === saved.code);
        progress.splice(index < 0 ? progress.length : index, 1, { step_code: saved.code, ...row });
      },
    },
    mistakes: {
      open: async () => mistakes.filter((mistake) => !mistake.fixed_at),
      fix: async (_, refs, at) =>
        mistakes.filter((mistake) => refs.includes(mistake.item_ref)).forEach((mistake) => (mistake.fixed_at = at)),
      record: async (_, wrong) => void mistakes.push(...wrong.map((mistake) => ({ ...mistake, wrong_count: 1, fixed_at: null }))),
    },
    attempts: {
      deleteOpen: async () => {},
      create: async (_, started, refs) => {
        attempts.push({
          id: `a${attempts.length}`,
          step_ref: started.id,
          step_code: started.code,
          item_refs: refs,
          answers: {},
          percent: null,
          passed: null,
          finished_at: null,
        });
        return { id: attempts.at(-1)!.id };
      },
      find: async (id) => attempts.find((attempt) => attempt.id === id) ?? null,
      findLastFinished: async (_, code) => attempts.findLast((attempt) => attempt.step_code === code && attempt.finished_at) ?? null,
      saveAnswers: async (id, answers) => void (attempts.find((attempt) => attempt.id === id)!.answers = answers),
      finish: async (id, result, at) =>
        void Object.assign(
          attempts.find((attempt) => attempt.id === id)!,
          { ...result, finished_at: at },
        ),
    },
  };
  return { ports, mistakes, progress };
}

describe("pronunciation flow", () => {
  it("passes a step, opens the next one and keeps only the first answer", async () => {
    const { ports } = memoryPorts("my knee hurts");
    const started = await startPronunciationAttempt(ports, "u0-1");
    expect(started.items).toHaveLength(2);
    expect(started.keys.map((key) => key.item.type)).toEqual(started.items.map((item) => item.type));
    expect((await answerPronunciationItem(ports, started.id, { index: 0, value: 0 })).first).toBe(true);
    expect((await answerPronunciationItem(ports, started.id, { index: 0, value: 2 })).first).toBe(false);
    const said = await sayPronunciationItem(ports, started.id, {
      index: 1,
      audio: new Uint8Array([1]),
      mimeType: "audio/webm",
      durationMs: 900,
    });
    expect([said.available, said.correct, said.score]).toEqual([true, true, 90]);
    const result = await finishPronunciationAttempt(ports, started.id);
    expect([result.percent, result.passed, result.opened?.code]).toEqual([100, true, "u0-2"]);
    expect((await readPronunciationPath(ports)).current).toBe("u0-2");
  });

  it("does not count an unheard answer and records wrong items as mistakes", async () => {
    const { ports, mistakes } = memoryPorts(null);
    const started = await startPronunciationAttempt(ports, "u0-1");
    await answerPronunciationItem(ports, started.id, { index: 0, value: 2 });
    const said = await sayPronunciationItem(ports, started.id, {
      index: 1,
      audio: new Uint8Array(),
      mimeType: "audio/webm",
      durationMs: 0,
    });
    expect([said.available, said.counted]).toEqual([false, false]);
    const result = await finishPronunciationAttempt(ports, started.id);
    expect([result.counted, result.percent, result.passed]).toEqual([1, 0, false]);
    expect(mistakes.map((mistake) => [mistake.item_ref, mistake.unit_no])).toEqual([["i1", 0]]);
    expect((await readPronunciationPath(ports)).mistakes.count).toBe(1);
  });

  it("reads back the last result of a passed step without writing anything", async () => {
    const { ports, mistakes, progress } = memoryPorts(null);
    expect(await readLastPronunciationResult(ports, "u0-2")).toBeNull();
    const started = await startPronunciationAttempt(ports, "u0-2");
    await answerPronunciationItem(ports, started.id, { index: 0, value: 3 });
    const finished = await finishPronunciationAttempt(ports, started.id);
    await startPronunciationAttempt(ports, "u0-2");
    const before = structuredClone({ progress, mistakes });
    const again = await readLastPronunciationResult(ports, "u0-2");
    expect(again).toEqual({ ...finished, opened: null });
    expect({ progress, mistakes }).toEqual(before);
  });

  it("gives no result for a step that was failed, so the step opens as usual", async () => {
    const { ports } = memoryPorts(null);
    const started = await startPronunciationAttempt(ports, "u0-2");
    await finishPronunciationAttempt(ports, started.id);
    expect(await readLastPronunciationResult(ports, "u0-2")).toBeNull();
  });
});
