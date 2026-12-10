import { cefrForBand, overallBand } from "./scoring/bands";
import type { AttemptRow } from "./attempt";
import type { TestRef } from "./test-content";

export const EXAM_SECTIONS = ["listening", "reading"] as const;
export type ExamSection = (typeof EXAM_SECTIONS)[number];
export type ExamModule = "academic" | "general";
export type ExamMeta = { series: string; module: ExamModule };
export type ExamParent = AttemptRow & { sections: string[]; current_section: number | null; notes: string };

export type ExamSeries = { series: string; takenCount: number; missing: ExamSection[] };

export type ExamState = {
  parent: ExamParent;
  finished: boolean;
  section: ExamSection;
  sectionNumber: number;
  sectionCount: number;
  openChild: AttemptRow | null;
  children: (AttemptRow & { title: string | null })[];
};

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

export const fitsSection = (test: TestRef, section: ExamSection, module: ExamModule) =>
  test.skill === section && (section === "listening" || test.module === module);

export const missingSections = (tests: TestRef[], module: ExamModule) =>
  EXAM_SECTIONS.filter((section) => !tests.some((test) => fitsSection(test, section, module)));

export function examSeriesOf(tests: TestRef[], module: ExamModule, takenListeningRefs: string[]): ExamSeries[] {
  const names = [...new Set(tests.map((test) => test.series).filter(Boolean))] as string[];
  return names.map((series) => {
    const own = tests.filter((test) => test.series === series);
    const ids = new Set(own.filter((test) => test.skill === "listening").map((test) => test.id));
    return { series, takenCount: takenListeningRefs.filter((ref) => ids.has(ref)).length, missing: missingSections(own, module) };
  });
}

export function examStateOf(parent: ExamParent, children: AttemptRow[], titles: Map<string, string>): ExamState {
  const index = Math.min(parent.current_section ?? 0, parent.sections.length - 1);
  return {
    parent,
    finished: parent.status === "submitted",
    section: parent.sections[index] as ExamSection,
    sectionNumber: index + 1,
    sectionCount: parent.sections.length,
    openChild: children.find((child) => child.status === "in_progress") ?? null,
    children: children.map((child) => ({ ...child, title: titles.get(child.test_ref ?? "") ?? null })),
  };
}

export function examResultOf(state: ExamState): ExamResult {
  const done = state.children.filter((child) => child.status === "submitted");
  const sections = done.map((child) => ({
    skill: child.skill ?? "",
    attemptId: child.id,
    testId: child.test_ref ?? "",
    raw: child.raw_score,
    max: child.max_score,
    band: child.band,
    isFloor: child.band_is_floor,
  }));
  const banded = sections.filter((section) => section.band !== null);
  const overall = overallBand(Object.fromEntries(banded.map((section) => [section.skill, section.band as number])));
  const ranked = [...banded].sort((a, b) => (a.band as number) - (b.band as number));
  return {
    title: done[0]?.title ?? "",
    sections,
    overall,
    lowest: ranked.length > 1 ? ranked[0].skill : null,
    cefr: overall !== null ? cefrForBand(overall) : null,
    finished: state.finished,
  };
}
