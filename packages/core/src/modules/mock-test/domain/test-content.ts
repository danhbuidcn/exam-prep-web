import type { TestBody, TestQuestion } from "@exam-prep/shared";

export type TestSummary = {
  id: string;
  version: number;
  program: string;
  skill: string;
  module: string | null;
  series: string | null;
  test_no: number | null;
  title: string;
  kind: string;
  topics: string[];
  question_count: number;
};

export type TestRow = TestSummary & { asset_paths: string[]; body: TestBody };

export type TestRef = Pick<TestSummary, "id" | "version" | "skill" | "module" | "series" | "test_no" | "title">;

export type TestFacet = {
  id: string;
  skill: string;
  module: string | null;
  sections: { partNumber: number; topic: string | null; questions: number; types: Record<string, number> }[];
};

export const SECRET_FIELDS = ["answers", "explanation", "evidenceSpan", "paraphrasePairs", "keywords"] as const;

export function facetOf(test: TestRow): TestFacet {
  return {
    id: test.id,
    skill: test.skill,
    module: test.module,
    sections: test.body.sections.map((section) => {
      const types: Record<string, number> = {};
      let questions = 0;
      for (const group of section.groups)
        for (const question of group.questions) {
          const count = question.selectCount ?? 1;
          types[group.type] = (types[group.type] ?? 0) + count;
          questions += count;
        }
      return { partNumber: section.partNumber, topic: section.topic ?? null, questions, types };
    }),
  };
}

export function withoutSecrets(test: TestRow): TestRow {
  const body = structuredClone(test.body);
  for (const section of body.sections)
    for (const group of section.groups)
      for (const question of group.questions) for (const field of SECRET_FIELDS) delete (question as Partial<TestQuestion>)[field];
  return { ...test, body };
}
