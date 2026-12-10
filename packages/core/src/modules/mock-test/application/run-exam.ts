import { AppError } from "@exam-prep/shared";
import type { AttemptRow } from "../domain/attempt";
import { LIMIT_MINUTES, deadlineFrom } from "../domain/attempt";
import {
  EXAM_SECTIONS,
  examResultOf,
  examSeriesOf,
  examStateOf,
  fitsSection,
  missingSections,
  type ExamMeta,
  type ExamModule,
  type ExamParent,
  type ExamResult,
  type ExamSeries,
  type ExamState,
} from "../domain/exam";
import type { TestRef } from "../domain/test-content";
import { attemptNotFound, attemptOrThrow, type MockTestPorts } from "./mock-test-ports";

const PROGRAM = "ielts";

export async function listExamSeries(ports: MockTestPorts, module: ExamModule): Promise<ExamSeries[]> {
  const [tests, taken] = await Promise.all([ports.tests.refs(PROGRAM), ports.exams.submittedExamRefs({ skill: "listening" })]);
  return examSeriesOf(tests, module, taken);
}

async function pickTest(ports: MockTestPorts, tests: TestRef[]): Promise<TestRef> {
  const done = new Set(await ports.exams.submittedExamRefs({ testIds: tests.map((test) => test.id) }));
  return tests.find((test) => !done.has(test.id)) ?? tests[0];
}

export async function startExam(ports: MockTestPorts, input: ExamMeta): Promise<AttemptRow> {
  const tests = (await ports.tests.refs(PROGRAM)).filter((test) => test.series === input.series);
  const [missing] = missingSections(tests, input.module);
  if (missing) throw new AppError("exam_section_test_missing", { section: missing });
  const open = await ports.exams.findOpenParent();
  if (open) return open;
  const parent = await ports.exams.createParent(ports.userId, EXAM_SECTIONS, input);
  await startExamSection(ports, parent.id);
  return parent;
}

async function examParent(ports: MockTestPorts, parentId: string): Promise<ExamParent> {
  const parent = (await attemptOrThrow(ports, parentId)) as ExamParent;
  if (parent.mode !== "exam" || parent.parent_id !== null || parent.test_ref !== null) throw attemptNotFound();
  return parent;
}

export async function getExam(ports: MockTestPorts, parentId: string): Promise<ExamState> {
  const parent = await examParent(ports, parentId);
  const children = await ports.exams.children(parentId);
  const refs = children.map((child) => child.test_ref).filter(Boolean) as string[];
  const titles = refs.length ? await ports.tests.titles(refs) : new Map<string, string>();
  return examStateOf(parent, children, titles);
}

export async function startExamSection(ports: MockTestPorts, parentId: string): Promise<AttemptRow> {
  const state = await getExam(ports, parentId);
  if (state.finished) throw new AppError("exam_already_finished");
  if (state.openChild) return state.openChild;
  const meta = JSON.parse(state.parent.notes) as ExamMeta;
  const tests = (await ports.tests.refs(PROGRAM)).filter(
    (test) => test.series === meta.series && fitsSection(test, state.section, meta.module),
  );
  if (!tests.length) throw new AppError("exam_section_test_missing", { section: state.section });
  const test = await pickTest(ports, tests);
  const now = ports.now();
  return ports.attempts.create(ports.userId, {
    program: PROGRAM,
    test_ref: test.id,
    content_version: test.version,
    parent_id: parentId,
    mode: "exam",
    skill: test.skill,
    parts: [],
    feedback_mode: null,
    started_at: now.toISOString(),
    deadline_at: deadlineFrom(now, LIMIT_MINUTES[state.section]),
  });
}

export async function advanceExam(ports: MockTestPorts, parentId: string): Promise<void> {
  const parent = (await attemptOrThrow(ports, parentId)) as ExamParent;
  const next = (parent.current_section ?? 0) + 1;
  const last = next >= parent.sections.length;
  await ports.exams.moveTo(parentId, last ? parent.sections.length - 1 : next, last ? ports.now().toISOString() : null);
}

export async function readExamResult(ports: MockTestPorts, parentId: string): Promise<ExamResult> {
  return examResultOf(await getExam(ports, parentId));
}

export async function findOpenExam(ports: MockTestPorts): Promise<{ id: string; sectionNumber: number; sectionCount: number } | null> {
  const open = await ports.exams.findOpenParent();
  return open ? { id: open.id, sectionNumber: (open.current_section ?? 0) + 1, sectionCount: open.sections.length } : null;
}
