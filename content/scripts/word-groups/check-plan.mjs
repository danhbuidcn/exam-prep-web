// Checks content/vocab/batches/plan-v2.md: every word exists in the words table, none is used twice (also not by the pilot batches),
// 6-8 words per group, slug pattern, valid type/topic, word level not above group level, root groups point to a root in roots/plan-v2.jsonl.
// Usage: node content/scripts/word-groups/check-plan.mjs [path/to/plan.md]      Exit code 1 on any error.
// Any plan other than plan-v2 (e.g. plan-v3) must also not reuse a word of plan-v2 or of a written group.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CEFR_ORDER, TOPICS, jsonlFiles, groupsDir, loadWordsTable, readJsonl, root, rootsDir } from "./lib.mjs";
import { GROUP_TYPES } from "./validate.mjs";

export const defaultPlan = path.join(root, "content/vocab/batches/plan-v2.md");

/** Parses the table rows of a plan: [{ part, slug, type, cefr, topic, words[] }]. */
export function parsePlan(markdown) {
  const rows = [];
  let part = null;
  for (const line of markdown.split("\n")) {
    const p = line.match(/^Part: `([^`]+)`/);
    if (p) { part = p[1]; continue; }
    const m = line.match(/^\| (\d+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/);
    if (m) rows.push({ part, slug: m[2].trim(), type: m[3].trim(), cefr: m[4].trim(), topic: m[5].trim(), words: m[6].split(",").map((w) => w.trim()), line });
  }
  return rows;
}

/** @returns {{ errors: string[], stats: object }} */
export function checkPlan(rows, table, { usedElsewhere = new Map(), rootIds = new Set() } = {}) {
  const errors = [];
  const seenWord = new Map(usedElsewhere);
  const slugs = new Set();
  const stats = { groups: rows.length, words: 0, byPart: {}, byType: {} };
  for (const r of rows) {
    const at = `${r.part}/${r.slug}`;
    const say = (m) => errors.push(`${at}: ${m}`);
    stats.byPart[r.part] = (stats.byPart[r.part] ?? 0) + 1;
    stats.byType[r.type] = (stats.byType[r.type] ?? 0) + 1;
    if (!r.part) say("no Part heading above this row");
    if (slugs.has(r.slug)) say("duplicate slug");
    slugs.add(r.slug);
    if (!GROUP_TYPES.includes(r.type)) say(`type "${r.type}" invalid`);
    if (!CEFR_ORDER.includes(r.cefr)) say(`cefr "${r.cefr}" invalid`);
    if (!TOPICS.includes(r.topic)) say(`topic "${r.topic}" invalid`);
    if (!r.slug.startsWith(`${r.cefr.toLowerCase()}-${r.topic}-`) || !/^[a-z0-9]+(-[a-z0-9]+)+$/.test(r.slug)) say(`slug must be <cefr>-<topic>-<kebab>`);
    if (r.type === "root") {
      const id = r.slug.split("-root-")[1]?.split("-")[0];
      if (!id) say(`root slug must contain "-root-<id>-"`);
      else if (rootIds.size && !rootIds.has(id)) say(`root "${id}" is not in roots/*.jsonl`);
    } else if (r.slug.includes("-root-")) say(`only root groups may contain "-root-" in the slug`);
    if (r.words.length < 6 || r.words.length > 8) say(`${r.words.length} words (6-8)`);
    const lemmas = new Set();
    for (const key of r.words) {
      stats.words++;
      const [lemma, pos] = key.split(":");
      if (!pos) { say(`"${key}" must be lemma:pos`); continue; }
      if (lemmas.has(lemma)) say(`lemma ${lemma} twice in the group`);
      lemmas.add(lemma);
      const row = table.get(key);
      if (!row) say(`${key} is not in the words table`);
      else if (CEFR_ORDER.indexOf(row.cefr) > CEFR_ORDER.indexOf(r.cefr)) say(`${key} is ${row.cefr}, above the group level ${r.cefr}`);
      if (seenWord.has(key)) say(`${key} is already in ${seenWord.get(key)}`);
      else seenWord.set(key, at);
    }
  }
  return { errors, stats };
}

/** Words used by the pilot batches (they are not in the plan, so the plan must not reuse them). */
export function pilotWords() {
  const used = new Map();
  for (const f of jsonlFiles(groupsDir).filter((f) => path.basename(f).startsWith("pilot"))) {
    for (const { value } of readJsonl(f)) for (const k of value?.words ?? []) used.set(k, `pilot:${value.slug}`);
  }
  return used;
}

/** Words already claimed before plan-v3: plan-v2 and every written group. A later plan (plan-v3) may not reuse them. */
export function earlierWords(plan = defaultPlan) {
  const used = pilotWords();
  for (const r of parsePlan(readFileSync(plan, "utf8"))) for (const w of r.words) if (!used.has(w)) used.set(w, `plan-v2:${r.slug}`);
  for (const f of jsonlFiles(groupsDir)) for (const { value } of readJsonl(f)) for (const k of value?.words ?? []) if (!used.has(k)) used.set(k, `written:${value.slug}`);
  return used;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2] ?? defaultPlan;
  const isLater = path.resolve(file) !== defaultPlan;
  const rows = parsePlan(readFileSync(file, "utf8"));
  const rootIds = new Set(jsonlFiles(rootsDir).flatMap(readJsonl).map((r) => r.value?.id).filter(Boolean));
  const { errors, stats } = checkPlan(rows, loadWordsTable(), { usedElsewhere: isLater ? earlierWords() : pilotWords(), rootIds });
  for (const e of errors) console.log(`ERROR ${e}`);
  console.log(`${stats.groups} groups, ${stats.words} words; parts ${JSON.stringify(stats.byPart)}; types ${JSON.stringify(stats.byType)}: ${errors.length} errors`);
  process.exit(errors.length ? 1 : 0);
}
