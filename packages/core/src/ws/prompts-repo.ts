// Writing and Speaking prompts from the Content project. Small tables: loaded whole and cached 10 minutes.
import { contentDb } from "../content/client";
import { NotFoundError } from "../errors";

export type ChartSeries = { name: string; values: number[]; chart?: "line" | "bar" | "pie" };
export type Chart = {
  type: "line" | "bar" | "pie" | "table" | "mixed";
  title: string;
  unit?: string;
  x_label?: string;
  y_label?: string;
  categories: string[];
  series: ChartSeries[];
};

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

type Catalog = { writing: WritingPrompt[]; speaking: SpeakingPrompt[]; loadedAt: number };
let cache: Catalog | null = null;
const TTL = 10 * 60 * 1000;

async function all<T>(table: string): Promise<T[]> {
  const { data, error } = await contentDb().from(table).select("*").is("archived_at", null).order("sort_order").order("id");
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

export async function promptCatalog(): Promise<Catalog> {
  if (cache && Date.now() - cache.loadedAt < TTL) return cache;
  const [writing, speaking] = await Promise.all([all<WritingPrompt>("writing_prompts"), all<SpeakingPrompt>("speaking_prompts")]);
  cache = { writing, speaking, loadedAt: Date.now() };
  return cache;
}

export function clearPromptCache() {
  cache = null;
}

export type WritingTest = {
  id: string;
  name: string;
  module: "academic" | "general";
  topic: string | null;
  task1: WritingPrompt;
  task2: WritingPrompt;
};

/** Writing tests = the two prompts sharing a test_id. */
export async function writingTests(): Promise<WritingTest[]> {
  const { writing } = await promptCatalog();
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

export async function writingTest(id: string): Promise<WritingTest> {
  const test = (await writingTests()).find((t) => t.id === id);
  if (!test) throw new NotFoundError("Writing test not found");
  return test;
}

export type SpeakingTest = { id: string; name: string; part1: SpeakingPrompt[]; part2: SpeakingPrompt; part3: SpeakingPrompt };

export async function speakingTests(): Promise<SpeakingTest[]> {
  const { speaking } = await promptCatalog();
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

export async function speakingTest(id: string): Promise<SpeakingTest> {
  const test = (await speakingTests()).find((t) => t.id === id);
  if (!test) throw new NotFoundError("Speaking test not found");
  return test;
}

export type FlatQuestion = { index: number; part: 1 | 2 | 3; promptRef: string; text: string; topic: string | null; cue: { title: string; bullets: string[] } | null; intro: string | null };

/** Questions of the chosen parts in speaking order; index = answer_index. */
export function flattenQuestions(prompts: SpeakingPrompt[], parts: number[]): FlatQuestion[] {
  const out: FlatQuestion[] = [];
  for (const part of [1, 2, 3] as const) {
    if (!parts.includes(part)) continue;
    let first = true;
    for (const p of prompts.filter((x) => x.part === part)) {
      if (part === 2 && p.cue_card) {
        out.push({ index: out.length, part, promptRef: p.id, text: p.cue_card.title, topic: p.topic, cue: p.cue_card, intro: first ? p.examiner_intro : null });
        first = false;
        continue;
      }
      for (const q of p.questions) {
        out.push({ index: out.length, part, promptRef: p.id, text: q.text, topic: p.topic, cue: null, intro: first ? p.examiner_intro : null });
        first = false;
      }
    }
  }
  return out;
}

export function testPrompts(t: SpeakingTest): SpeakingPrompt[] {
  return [...t.part1, t.part2, t.part3];
}

/** Text the model gets for a Task 1 visual (it never sees images). */
export function visualText(p: WritingPrompt): string | null {
  if (p.chart_text) return p.chart_text;
  if (!p.chart) return null;
  const c = p.chart;
  const rows = c.series.map((s) => `${s.name}: ${s.values.map((v, i) => `${c.categories[i]} ${v}${c.unit ?? ""}`).join(", ")}`);
  return `${c.type} chart "${c.title}". ${rows.join(". ")}`;
}
