import { AppError } from "@exam-prep/shared";
import type { AttemptAnswers, TestQuestion, TestSection } from "@exam-prep/shared";
import { getTestById, listTests } from "../content/tests-repo";
import { gradeAttempt } from "../scoring/grade-test";
import type { UserContext } from "../platform/user-context";
import { levelsFor, nearestLevel, placementOverall, skillBand, testletBand, TESTLETS_PER_SKILL, type Level } from "./adaptive";
import { readPlanProfile } from "./data";

export type PlacementSkill = "reading" | "listening";
export type Testlet = { ref: string; skill: PlacementSkill; level: Level };
export type DoneTestlet = { ref: string; answers: AttemptAnswers };

export function levelOfPart(skill: PlacementSkill, partNumber: number): Level {
  if (skill === "reading") return partNumber <= 1 ? "easy" : partNumber === 2 ? "medium" : "hard";
  return partNumber <= 1 ? "easy" : partNumber >= 4 ? "hard" : "medium";
}

export async function placementPool(skill: PlacementSkill, module: "academic" | "general"): Promise<Testlet[]> {
  const tests = await listTests({ program: "ielts", skill, ...(skill === "reading" ? { module } : {}) });
  const out: Testlet[] = [];
  for (const summary of tests) {
    const test = await getTestById(summary.id, summary.version);
    if (!test) continue;
    for (const section of test.body.sections) {
      const level = levelOfPart(skill, section.partNumber);
      if (skill === "listening") out.push({ ref: `${test.id}:${test.version}:${section.partNumber}`, skill, level });
      else
        for (const group of section.groups) out.push({ ref: `${test.id}:${test.version}:${section.partNumber}:${group.id}`, skill, level });
    }
  }
  return out;
}

const SECRET_FIELDS = ["answers", "explanation", "evidenceSpan", "paraphrasePairs", "keywords"] as const;

async function testletSection(ref: string, reveal: boolean): Promise<{ skill: PlacementSkill; section: TestSection }> {
  const [testId, version, part, groupId] = ref.split(":");
  const test = /^[0-9a-f-]{36}$/i.test(testId ?? "") && Number(version) > 0 ? await getTestById(testId, Number(version)) : null;
  const section = test?.body.sections.find((s) => s.partNumber === Number(part));
  if (!test || !section) throw new AppError("unknown_testlet", { ref });
  const groups = groupId ? section.groups.filter((g) => g.id === groupId) : section.groups;
  if (!groups.length) throw new AppError("unknown_testlet", { ref });
  const copy: TestSection = structuredClone({ ...section, groups });
  if (!reveal)
    for (const g of copy.groups) for (const q of g.questions) for (const f of SECRET_FIELDS) delete (q as Partial<TestQuestion>)[f];
  return { skill: test.skill as PlacementSkill, section: copy };
}

async function gradeTestlet(ref: string, answers: AttemptAnswers) {
  const { skill, section } = await testletSection(ref, true);
  const graded = gradeAttempt({ sections: [section] }, answers ?? {});
  return { skill, raw: graded.rawScore, max: graded.maxScore, share: graded.maxScore ? graded.rawScore / graded.maxScore : 0 };
}

async function previousRefs({ db }: UserContext): Promise<Set<string>> {
  const { data, error } = await db
    .from("attempts")
    .select("notes")
    .eq("mode", "diagnostic")
    .order("started_at", { ascending: false })
    .limit(4);
  if (error) throw error;
  const refs = new Set<string>();
  for (const row of data ?? []) {
    try {
      for (const t of (JSON.parse(row.notes ?? "{}").testlets ?? []) as { ref: string }[]) refs.add(t.ref);
    } catch {}
  }
  return refs;
}

export type NextTestlet =
  | { status: "testlet"; ref: string; level: Level; index: number; skill: PlacementSkill; section: TestSection }
  | { status: "finished" }
  | { status: "empty" };

export async function nextTestlet(ctx: UserContext, skill: PlacementSkill, done: DoneTestlet[]): Promise<NextTestlet> {
  if (done.length >= TESTLETS_PER_SKILL) return { status: "finished" };
  const profile = await readPlanProfile(ctx);
  const pool = await placementPool(skill, profile.module);
  if (!pool.length) return { status: "empty" };
  const shares = await Promise.all(done.map((d) => gradeTestlet(d.ref, d.answers).then((g) => g.share)));
  const wanted = levelsFor(shares)[done.length];
  const used = new Set(done.map((d) => d.ref));
  const unused = pool.filter((t) => !used.has(t.ref));
  if (!unused.length) return { status: "finished" };
  const level = nearestLevel(wanted, [...new Set(unused.map((t) => t.level))])!;
  const seen = await previousRefs(ctx);
  const sameLevel = unused.filter((t) => t.level === level);
  const fresh = sameLevel.filter((t) => !seen.has(t.ref));
  const choices = fresh.length ? fresh : sameLevel;
  const pick = choices[Math.floor(Math.random() * choices.length)];
  const { section } = await testletSection(pick.ref, false);
  return { status: "testlet", ref: pick.ref, level, index: done.length + 1, skill, section };
}

export type PlacementSkillResult = { band: number; testlets: { ref: string; level: Level; share: number; band: number }[] } | null;
export type PlacementOutcome = { reading: PlacementSkillResult; listening: PlacementSkillResult; overall: number | null };

export async function finishPlacement(ctx: UserContext, input: Record<PlacementSkill, DoneTestlet[]>): Promise<PlacementOutcome> {
  const outcome: PlacementOutcome = { reading: null, listening: null, overall: null };
  const now = new Date().toISOString();
  for (const skill of ["reading", "listening"] as const) {
    const done = (input[skill] ?? []).slice(0, TESTLETS_PER_SKILL);
    if (!done.length) continue;
    const graded = await Promise.all(done.map((d) => gradeTestlet(d.ref, d.answers)));
    if (graded.some((g) => g.skill !== skill)) throw new AppError("testlet_wrong_skill", { skill });
    const levels = levelsFor(graded.map((g) => g.share));
    const testlets = done.map((d, i) => ({
      ref: d.ref,
      level: levels[i],
      share: graded[i].share,
      band: testletBand(levels[i], graded[i].share),
    }));
    const band = skillBand(testlets.map((t) => t.band))!;
    const answers = Object.assign({}, ...done.map((d) => d.answers ?? {})) as AttemptAnswers;
    const { error } = await ctx.db.from("attempts").insert({
      user_id: ctx.userId,
      program: "ielts",
      mode: "diagnostic",
      skill,
      status: "submitted",
      answers: answers as never,
      started_at: now,
      submitted_at: now,
      raw_score: graded.reduce((sum, g) => sum + g.raw, 0),
      max_score: graded.reduce((sum, g) => sum + g.max, 0),
      band,
      notes: JSON.stringify({ testlets }),
    });
    if (error) throw error;
    outcome[skill] = { band, testlets };
  }
  outcome.overall = placementOverall(outcome.reading?.band ?? null, outcome.listening?.band ?? null);
  return outcome;
}
