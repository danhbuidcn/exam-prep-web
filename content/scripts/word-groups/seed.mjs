// Loads word-group batches into the content tables: words.entry + words.ipa_uk, word_groups (incl. v2 fields) and word_roots.
// Runs the validator first and stops on any error. Words must already exist (content/scripts/seed-s3.mjs --only words).
// Usage: node content/scripts/word-groups/seed.mjs [--cloud]
// Keys: NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (CLOUD_SUPABASE_URL / CLOUD_SUPABASE_SERVICE_ROLE_KEY with --cloud) from the environment or apps/web/.env.local.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { CEFR_ORDER, ORIGINAL, groupId, root, rootId, wordId } from "./lib.mjs";
import { loadAll, validate } from "./validate.mjs";

const input = loadAll();
const { errors } = validate(input);
if (errors.length) {
  for (const e of errors) console.error(`ERROR ${e}`);
  throw new Error(`${errors.length} validation errors; run validate.mjs`);
}

const cloud = process.argv.includes("--cloud");
const urlName = cloud ? "CLOUD_SUPABASE_URL" : "NEXT_PUBLIC_SUPABASE_URL";
const keyName = cloud ? "CLOUD_SUPABASE_SERVICE_ROLE_KEY" : "SUPABASE_SERVICE_ROLE_KEY";
const envFile = path.join(root, "apps/web/.env.local");
const fileEnv = existsSync(envFile)
  ? Object.fromEntries(readFileSync(envFile, "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]))
  : {};
const url = process.env[`${urlName}`] ?? fileEnv[`${urlName}`];
const key = process.env[`${keyName}`] ?? fileEnv[`${keyName}`];
if (!url || !key) throw new Error(`Missing ${urlName} / ${keyName} (environment or apps/web/.env.local)`);
const db = createClient(url, key, { auth: { persistSession: false } });

async function upsert(table, rows, onConflict = "id,version") {
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await db.from(table).upsert(rows.slice(i, i + 500), { onConflict });
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  console.log(`${cloud ? "cloud" : "local"} ${table}: ${rows.length}`);
}

// ---- Entries ----
const entries = input.entries.map((x) => x.value);
const ids = entries.map((e) => wordId(e.lemma, e.pos));
const found = new Set();
for (let i = 0; i < ids.length; i += 200) {
  const { data, error } = await db.from("words").select("id").eq("version", 1).in("id", ids.slice(i, i + 200));
  if (error) throw new Error(`words: ${error.message}`);
  data.forEach((r) => found.add(r.id));
}
const missing = entries.filter((e, i) => !found.has(ids[i]));
if (missing.length) throw new Error(`Not in the words table yet (run seed-s3.mjs --only words): ${missing.map((e) => `${e.lemma}:${e.pos}`).join(", ")}`);
// lemma/pos/cefr are sent only to satisfy NOT NULL on the insert path; existing rows keep every other column.
await upsert("words", entries.map((e, i) => {
  const { lemma, pos, cefr, ...entry } = e;
  return { id: ids[i], version: 1, lemma, pos, cefr, ipa_uk: e.ipa_uk, entry, is_ready: true };
}));

// ---- Groups: A2 → B1 → …, topics interleaved within a level (round robin in order of first appearance) ----
const groups = input.groups.map((x) => x.value);
const ordered = [];
for (const level of CEFR_ORDER) {
  const byTopic = new Map();
  for (const g of groups.filter((g) => g.cefr === level)) byTopic.set(g.topic, [...(byTopic.get(g.topic) ?? []), g]);
  const queues = [...byTopic.values()];
  while (queues.some((q) => q.length)) for (const q of queues) if (q.length) ordered.push(q.shift());
}
await upsert("word_groups", ordered.map((g, i) => ({
  id: groupId(g.slug), version: 1, program: "ielts", slug: g.slug, title_en: g.title_en, title_vi: g.title_vi, cefr: g.cefr, topic: g.topic,
  sort_order: i, word_ids: g.words.map((k) => wordId(...k.split(":"))), passage_en: g.passage_en, passage_vi: g.passage_vi,
  contrast: g.contrast ?? null, ...ORIGINAL,
  // v2 (null for legacy groups)
  type: g.type ?? null, hook_vi: g.hook_vi ?? null, link_vi: g.link_vi ?? null, diagram: g.diagram ?? null, exercises: g.exercises ?? null,
  minutes: g.minutes ?? null, root_slug: g.root ?? null, root_part: g.part ?? null,
})));

// ---- Roots: ordered by level, then by file order ----
const roots = (input.roots ?? []).map((x) => x.value);
if (roots.length) {
  const sorted = [...roots].sort((a, b) => CEFR_ORDER.indexOf(a.cefr) - CEFR_ORDER.indexOf(b.cefr));
  await upsert("word_roots", sorted.map((r, i) => ({
    id: rootId(r.id), version: 1, program: "ielts", slug: r.id, form: r.form, alt: r.alt, forms: r.forms, meaning_vi: r.meaning_vi, cefr: r.cefr,
    origin_note_vi: r.origin_note_vi, sort_order: i, word_ids: r.table.map((k) => wordId(...k.split(":"))), affixes: r.affixes, ...ORIGINAL,
  })));
}
