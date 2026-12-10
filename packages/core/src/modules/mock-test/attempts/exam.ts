import { AppError } from "@exam-prep/shared";
import { contentDb } from "../../../platform/database/content-client";
import type { UserContext } from "../../../platform/user-context";
import { getAttempt, type AttemptRow } from "./service/index";
import { cefrForBand, overallBand } from "../scoring/index";

export const EXAM_SECTIONS = ["listening", "reading"] as const;
export type ExamSection = (typeof EXAM_SECTIONS)[number];
const LIMIT_MINUTES: Record<ExamSection, number> = { listening: 32, reading: 60 };

type TestRef = {
  id: string;
  version: number;
  skill: string;
  module: string | null;
  series: string | null;
  test_no: number | null;
  title: string;
};

async function latestTests(): Promise<TestRef[]> {
  const { data, error } = await contentDb()
    .from("tests")
    .select("id, version, skill, module, series, test_no, title")
    .eq("program", "ielts")
    .is("archived_at", null)
    .order("test_no");
  if (error) throw error;
  return data as TestRef[];
}

export type ExamSeries = { series: string; takenCount: number; missing: ExamSection[] };

export async function listExamSeries({ db }: UserContext, module: "academic" | "general"): Promise<ExamSeries[]> {
  const tests = await latestTests();
  const names = [...new Set(tests.map((t) => t.series).filter(Boolean))] as string[];
  const { data: taken, error } = await db
    .from("attempts")
    .select("test_ref")
    .eq("mode", "exam")
    .eq("status", "submitted")
    .eq("skill", "listening");
  if (error) throw error;
  return names.map((series) => {
    const own = tests.filter((t) => t.series === series);
    const ids = new Set(own.filter((t) => t.skill === "listening").map((t) => t.id));
    return {
      series,
      takenCount: (taken ?? []).filter((r) => r.test_ref && ids.has(r.test_ref)).length,
      missing: EXAM_SECTIONS.filter((s) => !own.some((t) => t.skill === s && (s === "listening" || t.module === module))),
    };
  });
}

async function pickTest(ctx: UserContext, tests: TestRef[]): Promise<TestRef> {
  const { data, error } = await ctx.db
    .from("attempts")
    .select("test_ref")
    .eq("mode", "exam")
    .eq("status", "submitted")
    .in(
      "test_ref",
      tests.map((t) => t.id),
    );
  if (error) throw error;
  const done = new Set((data ?? []).map((r) => r.test_ref));
  return tests.find((t) => !done.has(t.id)) ?? tests[0];
}

export async function startExam(ctx: UserContext, input: { series: string; module: "academic" | "general" }): Promise<AttemptRow> {
  const tests = (await latestTests()).filter((t) => t.series === input.series);
  for (const section of EXAM_SECTIONS) {
    if (!tests.some((t) => t.skill === section && (section === "listening" || t.module === input.module)))
      throw new AppError("exam_section_test_missing", { section });
  }
  const open = await ctx.db
    .from("attempts")
    .select("*")
    .eq("mode", "exam")
    .eq("status", "in_progress")
    .is("parent_id", null)
    .is("test_ref", null)
    .maybeSingle();
  if (open.error) throw open.error;
  if (open.data) return open.data as unknown as AttemptRow;

  const { data, error } = await ctx.db
    .from("attempts")
    .insert({
      user_id: ctx.userId,
      program: "ielts",
      mode: "exam",
      sections: [...EXAM_SECTIONS],
      current_section: 0,
      notes: JSON.stringify({ series: input.series, module: input.module }),
    })
    .select("*")
    .single();
  if (error) throw error;
  const parent = data as unknown as AttemptRow & { notes: string };
  await startExamSection(ctx, parent.id);
  return parent;
}

export type ExamState = {
  parent: AttemptRow & { sections: string[]; current_section: number | null };
  finished: boolean;
  section: ExamSection;
  sectionNumber: number;
  sectionCount: number;
  openChild: AttemptRow | null;
  children: (AttemptRow & { title: string | null })[];
};

export async function getExam(ctx: UserContext, parentId: string): Promise<ExamState> {
  const parent = (await getAttempt(ctx, parentId)) as ExamState["parent"];
  if (parent.mode !== "exam" || parent.parent_id !== null || parent.test_ref !== null) throw new AppError("attempt_not_found");
  const { data, error } = await ctx.db.from("attempts").select("*").eq("parent_id", parentId).order("started_at");
  if (error) throw error;
  const children = (data ?? []) as unknown as AttemptRow[];
  const titles = new Map<string, string>();
  const ids = children.map((c) => c.test_ref).filter(Boolean) as string[];
  if (ids.length) {
    const { data: rows, error: e2 } = await contentDb().from("tests").select("id, title").in("id", ids);
    if (e2) throw e2;
    for (const r of rows ?? []) titles.set(r.id as string, r.title as string);
  }
  const index = Math.min(parent.current_section ?? 0, parent.sections.length - 1);
  return {
    parent,
    finished: parent.status === "submitted",
    section: parent.sections[index] as ExamSection,
    sectionNumber: index + 1,
    sectionCount: parent.sections.length,
    openChild: children.find((c) => c.status === "in_progress") ?? null,
    children: children.map((c) => ({ ...c, title: titles.get(c.test_ref ?? "") ?? null })),
  };
}

export async function startExamSection(ctx: UserContext, parentId: string): Promise<AttemptRow> {
  const state = await getExam(ctx, parentId);
  if (state.finished) throw new AppError("exam_already_finished");
  if (state.openChild) return state.openChild;
  const meta = JSON.parse((state.parent as unknown as { notes: string }).notes) as { series: string; module: "academic" | "general" };
  const tests = (await latestTests()).filter(
    (t) => t.series === meta.series && t.skill === state.section && (state.section === "listening" || t.module === meta.module),
  );
  if (!tests.length) throw new AppError("exam_section_test_missing", { section: state.section });
  const test = await pickTest(ctx, tests);
  const now = new Date();
  const { data, error } = await ctx.db
    .from("attempts")
    .insert({
      user_id: ctx.userId,
      program: "ielts",
      test_ref: test.id,
      content_version: test.version,
      parent_id: parentId,
      mode: "exam",
      skill: test.skill,
      started_at: now.toISOString(),
      deadline_at: new Date(now.getTime() + LIMIT_MINUTES[state.section] * 60000).toISOString(),
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as unknown as AttemptRow;
}

export async function advanceExam(ctx: UserContext, parentId: string): Promise<void> {
  const parent = (await getAttempt(ctx, parentId)) as ExamState["parent"];
  const next = (parent.current_section ?? 0) + 1;
  const last = next >= parent.sections.length;
  const { error } = await ctx.db
    .from("attempts")
    .update(
      last
        ? { status: "submitted", submitted_at: new Date().toISOString(), current_section: parent.sections.length - 1 }
        : { current_section: next },
    )
    .eq("id", parentId);
  if (error) throw error;
}

export type ExamResult = {
  title: string;
  sections: {
    skill: string;
    attemptId: string;
    testId: string;
    raw: number | null;
    max: number | null;
    band: number | null;
    isFloor: boolean;
  }[];
  overall: number | null;
  lowest: string | null;
  cefr: string | null;
  finished: boolean;
};

export async function readExamResult(ctx: UserContext, parentId: string): Promise<ExamResult> {
  const state = await getExam(ctx, parentId);
  const done = state.children.filter((c) => c.status === "submitted");
  const sections = done.map((c) => ({
    skill: c.skill ?? "",
    attemptId: c.id,
    testId: c.test_ref ?? "",
    raw: c.raw_score,
    max: c.max_score,
    band: c.band,
    isFloor: c.band_is_floor,
  }));
  const bands = Object.fromEntries(sections.filter((s) => s.band !== null).map((s) => [s.skill, s.band as number]));
  const overall = overallBand(bands);
  const ranked = sections.filter((s) => s.band !== null).sort((a, b) => (a.band as number) - (b.band as number));
  return {
    title: done[0]?.title ?? "",
    sections,
    overall,
    lowest: ranked.length > 1 ? ranked[0].skill : null,
    cefr: overall !== null ? cefrForBand(overall) : null,
    finished: state.finished,
  };
}

export async function findOpenExam({ db }: UserContext): Promise<{ id: string; sectionNumber: number; sectionCount: number } | null> {
  const { data, error } = await db
    .from("attempts")
    .select("id, sections, current_section")
    .eq("mode", "exam")
    .eq("status", "in_progress")
    .is("parent_id", null)
    .is("test_ref", null)
    .maybeSingle();
  if (error) throw error;
  return data ? { id: data.id, sectionNumber: (data.current_section ?? 0) + 1, sectionCount: data.sections.length } : null;
}
