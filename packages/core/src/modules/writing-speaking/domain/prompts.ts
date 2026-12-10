import { AppError, type Chart } from "@exam-prep/shared";

export type WritingPrompt = {
  id: string;
  version: number;
  test_id: string | null;
  test_name: string | null;
  task: 1 | 2;
  variant: "academic" | "general";
  type: string;
  letter_tone: string | null;
  topic: string | null;
  prompt_text: string;
  chart: Chart | null;
  chart_text: string | null;
  image_path: string | null;
  image_alt: string | null;
  min_words: number;
  minutes: number;
  sample_answer: string | null;
  sort_order: number;
};

export type SpeakingQuestion = { text: string; type?: string; audio_path?: string };
export type Toolkit = {
  phrases?: string[];
  framework?: { name: string; steps: string[]; when?: string };
  linkers?: string[];
  openers?: string[];
  try_phrases?: string[];
};
export type SpeakingPrompt = {
  id: string;
  version: number;
  test_id: string | null;
  test_name: string | null;
  part: 1 | 2 | 3;
  topic: string | null;
  category: string | null;
  examiner_intro: string | null;
  questions: SpeakingQuestion[];
  cue_card: { title: string; bullets: string[] } | null;
  impromptu: boolean;
  toolkit: Toolkit | null;
  sort_order: number;
};

export type PromptSet = { writing: WritingPrompt[]; speaking: SpeakingPrompt[] };
export type PromptCatalog = { load(): Promise<PromptSet> };

export type WritingTest = {
  id: string;
  name: string;
  module: "academic" | "general";
  topic: string | null;
  task1: WritingPrompt;
  task2: WritingPrompt;
};

export function groupWritingTests(writing: WritingPrompt[]): WritingTest[] {
  const byTest = new Map<string, WritingPrompt[]>();
  for (const p of writing) if (p.test_id) byTest.set(p.test_id, [...(byTest.get(p.test_id) ?? []), p]);
  const out: WritingTest[] = [];
  for (const [id, list] of byTest) {
    const task1 = list.find((p) => p.task === 1);
    const task2 = list.find((p) => p.task === 2);
    if (!task1 || !task2) continue;
    out.push({ id, name: task1.test_name ?? "Writing", module: task1.variant, topic: task2.topic ?? task1.topic, task1, task2 });
  }
  return out.sort((a, b) => a.task1.sort_order - b.task1.sort_order);
}

export function findWritingTest(tests: WritingTest[], id: string): WritingTest {
  const test = tests.find((t) => t.id === id);
  if (!test) throw new AppError("writing_test_not_found");
  return test;
}

export type SpeakingTest = { id: string; name: string; part1: SpeakingPrompt[]; part2: SpeakingPrompt; part3: SpeakingPrompt };

export function groupSpeakingTests(speaking: SpeakingPrompt[]): SpeakingTest[] {
  const byTest = new Map<string, SpeakingPrompt[]>();
  for (const p of speaking) if (p.test_id && !p.impromptu) byTest.set(p.test_id, [...(byTest.get(p.test_id) ?? []), p]);
  const out: SpeakingTest[] = [];
  for (const [id, list] of byTest) {
    const part1 = list.filter((p) => p.part === 1);
    const part2 = list.find((p) => p.part === 2);
    const part3 = list.find((p) => p.part === 3);
    if (!part1.length || !part2 || !part3) continue;
    out.push({ id, name: part2.test_name ?? "Speaking", part1, part2, part3 });
  }
  return out.sort((a, b) => a.part2.sort_order - b.part2.sort_order);
}

export function findSpeakingTest(tests: SpeakingTest[], id: string): SpeakingTest {
  const test = tests.find((t) => t.id === id);
  if (!test) throw new AppError("speaking_test_not_found");
  return test;
}

export type FlatQuestion = {
  index: number;
  part: 1 | 2 | 3;
  promptRef: string;
  text: string;
  topic: string | null;
  cue: { title: string; bullets: string[] } | null;
  intro: string | null;
};

export function flattenQuestions(prompts: SpeakingPrompt[], parts: number[]): FlatQuestion[] {
  const out: FlatQuestion[] = [];
  for (const part of [1, 2, 3] as const) {
    if (!parts.includes(part)) continue;
    let first = true;
    for (const p of prompts.filter((x) => x.part === part)) {
      if (part === 2 && p.cue_card) {
        out.push({
          index: out.length,
          part,
          promptRef: p.id,
          text: p.cue_card.title,
          topic: p.topic,
          cue: p.cue_card,
          intro: first ? p.examiner_intro : null,
        });
        first = false;
        continue;
      }
      for (const q of p.questions) {
        out.push({
          index: out.length,
          part,
          promptRef: p.id,
          text: q.text,
          topic: p.topic,
          cue: null,
          intro: first ? p.examiner_intro : null,
        });
        first = false;
      }
    }
  }
  return out;
}

export function testPrompts(t: SpeakingTest): SpeakingPrompt[] {
  return [...t.part1, t.part2, t.part3];
}

export function visualText(p: WritingPrompt): string | null {
  if (p.chart_text) return p.chart_text;
  if (!p.chart) return null;
  const c = p.chart;
  const rows = c.series.map((s) => `${s.name}: ${s.values.map((v, i) => `${c.categories[i]} ${v}${c.unit ?? ""}`).join(", ")}`);
  return `${c.type} chart "${c.title}". ${rows.join(". ")}`;
}
