// Checks content/road/curriculum.json against the content it points at.
// Usage: node content/road/validate.mjs [path/to/curriculum.json]      Exit code 1 on any error.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { basesOf, checkRef, loadSources } from "./sources.mjs";

export const MAX_ITEMS = 3;
export const MINUTES_TOLERANCE = 5;

/** Ref namespaces each item kind may point at. */
export const KIND_REFS = {
  pronunciation: ["pron"], grammar: ["grammar"], grammar_check: ["grammar"], vocab_new: ["group"], vocab_review: ["group"],
  dictation: ["dictation"], shadowing: ["dictation", "test"], listening_graded: ["graded"], reading_graded: ["graded"],
  speaking_p1: ["speaking"], speaking: ["speaking"], writing_sentence: ["grammar"], writing_paragraph: ["grammar"],
  writing_task1: ["writing"], writing_task2: ["writing"], writing_rewrite: ["writing"], question_type_lesson: ["qtype"],
  listening: ["test", "qtype"], reading: ["test", "qtype"], mistake_log: ["mistakes"], foundation_check: ["check"],
  weekly_check: ["check"], milestone_check: ["milestone"],
};
const SKILL_OF_KIND = {
  listening: "listening", listening_graded: "listening", dictation: "listening", shadowing: "listening",
  reading: "reading", reading_graded: "reading",
  writing_sentence: "writing", writing_paragraph: "writing", writing_task1: "writing", writing_task2: "writing", writing_rewrite: "writing",
  speaking: "speaking", speaking_p1: "speaking",
};
export const SKILLS_FROM_TIER = ["format", "precision"];
/** Each of the 4 skills appears at least this often in every unit from the Format tier on. */
export const MIN_SKILL_ITEMS = 2;

/** Listening and Speaking each get at least this share of all road minutes (wip/2026-12-03-micro-lessons.md). */
export const MIN_SKILL_SHARE = 25;
/** Card lessons (grammar, pronunciation, question-type lessons): ≤ 12 minutes = ≤ 10 minutes of cards + the recap. */
export const LESSON_KINDS = ["grammar", "pronunciation", "question_type_lesson"];
export const MAX_LESSON_MINUTES = 12;
/** Skills a kind trains for the share count: shadowing is listening and speaking, pronunciation is speaking. */
export const shareSkillsOf = (item) => {
  if (item.kind === "shadowing") return ["listening", "speaking"];
  if (item.kind === "pronunciation") return ["speaking"];
  const skill = skillOf(item);
  return skill === "listening" || skill === "speaking" ? [skill] : [];
};
/** Percent of all road minutes that train `listening` and `speaking`. */
export function skillShares(c) {
  const total = c.days.reduce((n, d) => n + d.items.reduce((m, i) => m + i.minutes, 0), 0);
  const minutes = { listening: 0, speaking: 0 };
  for (const d of c.days) for (const i of d.items) for (const skill of shareSkillsOf(i)) minutes[skill] += i.minutes;
  return { listening: (100 * minutes.listening) / total, speaking: (100 * minutes.speaking) / total };
}

const refsOf = (item) => [...[item.ref].flat(), ...(item.review ?? [])];
export const skillOf = (item) => SKILL_OF_KIND[item.kind] ?? (item.kind === "question_type_lesson" ? item.ref.split(":")[1].split("/")[0] : null);

/** @returns {{ errors: string[], warnings: string[], stats: object }} */
export function validate(c, src) {
  const errors = [];
  const warnings = [];
  const unitsTotal = c.units.length;
  const milestoneUnits = new Set(c.milestones.map((m) => m.unit));
  const tierOf = (unit) => c.tiers.find((t) => unit >= t.units[0] && unit <= t.units[1])?.code;

  // Structure: days 1..N in order; each unit = steps 1–10 (+ 11 = milestone check on milestone units).
  c.days.forEach((d, i) => {
    const at = `day ${d.day}`;
    if (d.day !== i + 1) errors.push(`${at}: expected day ${i + 1}`);
    if (d.tier !== tierOf(d.unit)) errors.push(`${at}: tier ${d.tier} but unit ${d.unit} is ${tierOf(d.unit)}`);
    if (!d.title_vi?.startsWith(`Ngày ${d.day} · `) || !d.goal_vi) errors.push(`${at}: missing title_vi "Ngày ${d.day} · …" or goal_vi`);
  });
  for (let unit = 1; unit <= unitsTotal; unit++) {
    const steps = c.days.filter((d) => d.unit === unit).map((d) => d.step).join(",");
    const want = [...Array(10).keys()].map((k) => k + 1).concat(milestoneUnits.has(unit) ? [11] : []).join(",");
    if (steps !== want) errors.push(`unit ${unit}: steps ${steps}, expected ${want}`);
  }

  const introduced = new Map();
  const lemmaDay = new Map();
  const usage = new Map();
  for (const d of c.days) {
    const at = `day ${d.day}`;
    if (!d.items.length || d.items.length > MAX_ITEMS) errors.push(`${at}: ${d.items.length} items (1–${MAX_ITEMS})`);
    if (!d.items[0]?.required) errors.push(`${at}: first item must be the required one`);
    if (d.items.filter((i) => i.required).length !== 1) errors.push(`${at}: exactly one required item`);
    const minutes = d.items.reduce((s, i) => s + i.minutes, 0);
    const exam = d.items.every((i) => i.kind === "milestone_check");
    if (!exam && minutes > c.minutes_per_day + MINUTES_TOLERANCE) errors.push(`${at}: ${minutes} minutes (> ${c.minutes_per_day} ± ${MINUTES_TOLERANCE})`);
    if (!exam && minutes < c.minutes_per_day - MINUTES_TOLERANCE) warnings.push(`${at}: only ${minutes} minutes`);
    for (const item of d.items) {
      if (!KIND_REFS[item.kind]) { errors.push(`${at}: unknown kind ${item.kind}`); continue; }
      if (!item.title_vi) errors.push(`${at}: ${item.kind} has no title_vi`);
      if (LESSON_KINDS.includes(item.kind) && item.minutes > MAX_LESSON_MINUTES) errors.push(`${at}: ${item.kind} takes ${item.minutes} minutes (≤ ${MAX_LESSON_MINUTES})`);
      const refs = refsOf(item);
      if (!refs.length) errors.push(`${at}: ${item.kind} has no ref`);
      for (const ref of refs) {
        const why = checkRef(ref, src, { units: unitsTotal, milestones: c.milestones.length });
        if (why) errors.push(`${at}: ${ref}: ${why}`);
        if (!KIND_REFS[item.kind].includes(ref.split(":")[0])) errors.push(`${at}: ${item.kind} cannot point at ${ref}`);
      }
      for (const ref of [item.ref].flat()) usage.set(ref, (usage.get(ref) ?? 0) + 1);
      if ((item.kind === "listening" || item.kind === "reading") && item.ref.startsWith("test:")) {
        const test = src.tests.get(item.ref.slice(5).split("#")[0]);
        if (test && test.skill !== item.kind) errors.push(`${at}: ${item.ref} is a ${test.skill} test, item is ${item.kind}`);
      }
      if (item.kind === "vocab_new") {
        for (const ref of item.ref) {
          if (introduced.has(ref)) errors.push(`${at}: ${ref} already taught on day ${introduced.get(ref)}`);
          introduced.set(ref, d.day);
          for (const w of src.groups.get(ref.slice(6))?.words ?? []) {
            const lemma = w.split(":")[0];
            if (!lemmaDay.has(lemma)) lemmaDay.set(lemma, d.day);
          }
        }
      }
      const reviewed = item.kind === "vocab_review" ? item.ref : item.review ?? [];
      for (const ref of reviewed) if (!(introduced.get(ref) < d.day)) errors.push(`${at}: reviews ${ref} before it is taught`);
    }
  }

  // A derived word is never taught before its base (able → unable).
  const known = new Set(lemmaDay.keys());
  for (const [lemma, day] of lemmaDay) {
    for (const base of basesOf(lemma, known)) if (lemmaDay.get(base) > day) errors.push(`word ${lemma} (day ${day}) is taught before its base ${base} (day ${lemmaDay.get(base)})`);
  }

  // From the Format tier on, every unit trains all 4 skills.
  const skillsByUnit = {};
  for (const u of c.units.filter((u) => SKILLS_FROM_TIER.includes(u.tier))) {
    const counts = { listening: 0, reading: 0, writing: 0, speaking: 0 };
    for (const d of c.days.filter((x) => x.unit === u.unit)) for (const i of d.items) if (skillOf(i)) counts[skillOf(i)]++;
    skillsByUnit[u.unit] = counts;
    for (const [skill, n] of Object.entries(counts)) if (n < MIN_SKILL_ITEMS) errors.push(`unit ${u.unit}: ${skill} appears ${n} times (≥ ${MIN_SKILL_ITEMS})`);
  }

  // Listening and Speaking each take at least a quarter of all minutes.
  for (const [skill, share] of Object.entries(skillShares(c))) if (share < MIN_SKILL_SHARE) errors.push(`${skill} is ${share.toFixed(1)}% of all minutes (≥ ${MIN_SKILL_SHARE}%)`);

  // Content gaps: refs the app can open but whose content is still missing or reused.
  const grammarPlanned = [...usage.keys()].filter((r) => r.startsWith("grammar:") && !r.includes("#") && !src.grammar.get(r.slice(8)).lessons.length);
  for (const r of grammarPlanned) warnings.push(`${r}: topic has no lesson yet`);
  const words = [...introduced.keys()].reduce((n, r) => n + (src.groups.get(r.slice(6))?.words.length ?? 0), 0);
  const stats = { days: c.days.length, units: unitsTotal, groups: introduced.size, words, usage, grammarPlanned, skillsByUnit };
  return { errors, warnings, stats };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "curriculum.json");
  const { errors, warnings, stats } = validate(JSON.parse(readFileSync(file, "utf8")), loadSources());
  for (const w of warnings) console.log(`warn  ${w}`);
  for (const e of errors.slice(0, 100)) console.log(`error ${e}`);
  console.log(`${stats.days} days · ${stats.units} units · ${stats.groups} word groups · ${stats.words} words · ${errors.length} errors · ${warnings.length} warnings`);
  process.exit(errors.length ? 1 : 0);
}
