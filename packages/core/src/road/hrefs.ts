// F11: `resolveRoadTarget` — where "Bắt đầu" of each item goes (deep links to the take screens, F11 table "Link sâu").
import { listDictation } from "../study/dictation-service";
import { nextGrammarLesson, nextGrammarLessonIn } from "../study/grammar-service";
import { listSpeaking } from "../ws/speaking-service";
import { listWriting } from "../ws/writing-service";
import { vocabToday } from "../study/vocab-service";
import { readPartPool, readTypeStats } from "../plan/data";
import { addDays } from "../plan/dates";
import { pickPart, preferredPart, RECENT_DAYS, weakestType, type PartCandidate } from "../plan/pick-content";
import type { PlanKind } from "../plan/week-template";
import type { UserContext } from "../user-context";
import type { SkillCode } from "../plan/band";
import { MAIN_QUESTION_TYPES, grammarOfUnit, tierOfUnit } from "./curriculum";

export type RoadTarget = { href: string; title: string | null; questionType: string | null };
export type TargetRequest = {
  key: string;
  kind: PlanKind;
  skill: SkillCode | null;
  minutes: number;
  /** Unit of the item (picks the grammar topic, the short writing prompt, the speaking parts). */
  unit: number;
  /** Main question type of the unit (`MAIN_QUESTION_TYPES` slug): Reading / Listening pick a part that has it. */
  questionType: string | null;
};

/** Adds `from=road&node=<key>` so the take screen returns to the road and marks the item. */
export function withRoad(href: string, key: string): string {
  return `${href}${href.includes("?") ? "&" : "?"}from=road&node=${key}`;
}

const plain = (href: string): RoadTarget => ({ href, title: null, questionType: null });

/** Fallbacks when a screen has nothing to offer: never a dead button. */
const FALLBACK: Partial<Record<PlanKind, string>> = {
  vocab_new: "/ielts/vocab",
  vocab_review: "/ielts/vocab",
  collocation: "/ielts/vocab",
  grammar: "/ielts/grammar",
  grammar_check: "/ielts/grammar/check",
  dictation: "/ielts/dictation",
  reading: "/ielts/mock-tests",
  listening: "/ielts/mock-tests",
  weekly_check: "/ielts/mock-tests",
  writing_t1: "/ielts/mock-tests?skill=writing",
  writing_t2: "/ielts/mock-tests?skill=writing",
  speaking: "/ielts/mock-tests?skill=speaking",
};

async function safely<T>(run: () => Promise<T>): Promise<T | null> {
  try {
    return await run();
  } catch {
    return null;
  }
}

/**
 * Targets for `items` (in road order). Reading / listening / weekly check pick a different test part each,
 * the same way the weekly plan does; grammar and dictation point at the next lesson not done yet.
 */
export async function resolveRoadTargets(
  ctx: UserContext,
  items: TargetRequest[],
  context: { today: string; module: "academic" | "general"; bands: Record<SkillCode, number> },
): Promise<Map<string, RoadTarget>> {
  const out = new Map<string, RoadTarget>();
  const wants = (...kinds: PlanKind[]) => items.some((i) => kinds.includes(i.kind));

  // Foundation units practise their own grammar topic; the other tiers follow the learner's next lesson.
  const unitTopics = new Map<number, readonly string[]>();
  for (const item of items) {
    const grammar = item.kind === "grammar" ? grammarOfUnit(item.unit) : null;
    if (grammar) unitTopics.set(item.unit, grammar.topics);
  }
  const [due, grammar, dictations, writing, speaking, unitGrammar] = await Promise.all([
    wants("vocab_review") ? safely(() => vocabToday(ctx)) : null,
    wants("grammar") ? safely(() => nextGrammarLesson(ctx)) : null,
    wants("dictation") ? safely(() => listDictation(ctx)) : null,
    wants("writing_t1", "writing_t2") ? safely(() => listWriting(ctx, context.module)) : null,
    wants("speaking") ? safely(() => listSpeaking(ctx)) : null,
    Promise.all([...unitTopics].map(async ([unit, topics]) => [unit, await safely(() => nextGrammarLessonIn(ctx, topics))] as const)),
  ]);

  const lessonHref = (lesson: { topicSlug: string; lessonSlug: string } | null) => (lesson ? `/ielts/grammar/${lesson.topicSlug}/${lesson.lessonSlug}/practice` : null);
  const grammarHref = lessonHref(grammar);
  const grammarOfItem = new Map(unitGrammar.map(([unit, lesson]) => [unit, lessonHref(lesson)]));
  // Writing / speaking: a test not done yet (a different one per item), else the first one.
  const usedTests = new Set<string>();
  const pickTest = <T extends { id: string; done: boolean }>(tests: T[] | undefined): T | null => {
    if (!tests?.length) return null;
    const test = tests.find((t) => !t.done && !usedTests.has(t.id)) ?? tests.find((t) => !usedTests.has(t.id)) ?? tests[0];
    usedTests.add(test.id);
    return test;
  };
  const dictation = dictations ? (dictations.find((d) => d.open) ?? dictations.find((d) => d.lastAccuracy == null) ?? dictations[0] ?? null) : null;

  const pools: Partial<Record<"reading" | "listening", PartCandidate[]>> = {};
  const exclude = new Set<string>();
  const stats = wants("reading", "listening", "weekly_check")
    ? ((await safely(() => readTypeStats(ctx, `${addDays(context.today, -RECENT_DAYS)}T00:00:00Z`))) ?? { stats: [], lastDone: new Map<string, string>() })
    : { stats: [], lastDone: new Map<string, string>() };

  for (const item of items) {
    const fallback = FALLBACK[item.kind] ?? "/ielts/dictation";
    switch (item.kind) {
      case "vocab_new":
      case "collocation":
        out.set(item.key, plain("/ielts/vocab/review?kind=new"));
        break;
      case "vocab_review":
        // Nothing due → new words instead, so the button always leads somewhere.
        out.set(item.key, plain(due && due.due === 0 ? "/ielts/vocab/review?kind=new" : "/ielts/vocab/review?kind=review"));
        break;
      case "grammar":
        out.set(item.key, plain(grammarOfItem.get(item.unit) ?? grammarHref ?? fallback));
        break;
      case "writing_t1":
      case "writing_t2": {
        const test = pickTest(writing?.tests);
        out.set(item.key, test ? { href: `/ielts/writing/${test.id}?task=${item.kind === "writing_t1" ? 1 : 2}`, title: test.name, questionType: null } : plain(fallback));
        break;
      }
      case "speaking": {
        const test = pickTest(speaking?.tests);
        const tier = tierOfUnit(item.unit);
        const parts = tier === "pre" || tier === "foundation" ? "1" : "1,2,3";
        out.set(item.key, test ? { href: `/ielts/speaking/${test.id}?parts=${parts}`, title: test.name, questionType: null } : plain(fallback));
        break;
      }
      case "writing_sentence":
      case "writing_paragraph":
        out.set(item.key, plain(`/ielts/writing/short?mode=${item.kind === "writing_sentence" ? "sentence" : "paragraph"}&unit=${item.unit}`));
        break;
      case "grammar_check":
        out.set(item.key, plain("/ielts/grammar/check/run"));
        break;
      case "dictation":
        out.set(item.key, { href: dictation ? `/ielts/dictation/${dictation.id}` : fallback, title: dictation?.title ?? null, questionType: null });
        break;
      case "reading":
      case "listening":
      case "weekly_check": {
        const skill = item.kind === "listening" ? "listening" : "reading";
        const all = (pools[skill] ??= (await safely(() => readPartPool(skill, context.module))) ?? []);
        // Format units practise their main question type: only parts that have it (none → any part).
        const main = item.questionType ? MAIN_QUESTION_TYPES.find((q) => q.slug === item.questionType && q.skill === skill) : undefined;
        const typed = main?.types.length ? all.filter((p) => main.types.some((type) => p.types[type])) : [];
        const pool = typed.length ? typed : all;
        const mainType = typed.length ? (main!.types.find((type) => typed.some((p) => p.types[type])) ?? null) : null;
        const weak = mainType ?? weakestType(stats.stats.filter((s) => s.skill === skill), [...new Set(pool.flatMap((p) => Object.keys(p.types)))]);
        const band = context.bands[skill === "listening" ? "l" : "r"];
        const first = pickPart(pool, { lastDone: stats.lastDone, today: context.today, weakType: weak, preferred: preferredPart(skill, band), exclude });
        if (!first) {
          out.set(item.key, plain(fallback));
          break;
        }
        exclude.add(`${first.testId}:${first.partNumber}`);
        const parts = [first.partNumber];
        if (item.minutes >= 40) {
          const next = pool.find((p) => p.testId === first.testId && p.partNumber === first.partNumber + 1 && !exclude.has(`${p.testId}:${p.partNumber}`));
          if (next) {
            parts.push(next.partNumber);
            exclude.add(`${next.testId}:${next.partNumber}`);
          }
        }
        out.set(item.key, { href: `/ielts/${skill}/${first.testId}?parts=${parts.join(",")}`, title: first.title, questionType: main ? main.slug : weak && first.types[weak] ? weak : null });
        break;
      }
      default:
        out.set(item.key, plain(fallback));
    }
  }
  return out;
}
