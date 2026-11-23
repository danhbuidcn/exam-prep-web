// Loads S4 content into the content tables: Writing prompts (2 per test), Speaking prompts (tests + Impromptu).
// Ids are derived from stable keys, so a rerun updates rows instead of adding new ones.
// Usage: node content/scripts/seed-s4.mjs [--cloud]   (env file: apps/web/.env.local, or ENV_FILE=/path)
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const seed = path.join(root, "content/seed");
const envFile = process.env.ENV_FILE ?? path.join(root, "apps/web/.env.local");
const env = Object.fromEntries(
  readFileSync(envFile, "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const cloud = process.argv.includes("--cloud");
const urlName = cloud ? "CLOUD_SUPABASE_URL" : "NEXT_PUBLIC_SUPABASE_URL";
const keyName = cloud ? "CLOUD_SUPABASE_SERVICE_ROLE_KEY" : "SUPABASE_SERVICE_ROLE_KEY";
const url = process.env[urlName] ?? env[urlName];
const key = process.env[keyName] ?? env[keyName];
if (!url || !key) throw new Error(`Missing ${urlName} / ${keyName} (environment or ${envFile})`);
const db = createClient(url, key, { auth: { persistSession: false } });

/** Stable uuid (v5-style layout) from a name (same as seed-s3.mjs). */
function uid(name) {
  const h = createHash("sha1").update(`exam-prep:${name}`).digest("hex");
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
const read = (file) => JSON.parse(readFileSync(path.join(seed, file), "utf8"));
const ORIGINAL = { source: "original", license: "CC BY 4.0 (exam-prep, written by Claude)" };

async function upsert(table, rows) {
  const { error } = await db.from(table).upsert(rows, { onConflict: "id,version" });
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`${cloud ? "cloud" : "local"} ${table}: ${rows.length}`);
}

// ---- Writing ----
const writing = [];
read("writing/tests.json").forEach((t, i) => {
  const testId = uid(`writing-test:${t.key}`);
  const common = { program: "ielts", test_id: testId, test_name: t.name, variant: t.variant, ...ORIGINAL };
  writing.push({
    ...common, id: uid(`writing:${t.key}:1`), task: 1, type: t.task1.type, letter_tone: t.task1.tone ?? null, topic: t.topic,
    prompt_text: t.task1.prompt, chart: t.task1.chart ?? null, chart_text: t.task1.chart_text ?? null,
    image_path: t.task1.image ?? null, image_alt: t.task1.image_alt ?? null, min_words: 150, minutes: 20, sort_order: i * 2,
  });
  writing.push({
    ...common, id: uid(`writing:${t.key}:2`), task: 2, type: t.task2.type, letter_tone: null, topic: t.task2.topic ?? t.topic,
    prompt_text: t.task2.prompt, chart: null, chart_text: null, image_path: null, image_alt: null, min_words: 250, minutes: 40, sort_order: i * 2 + 1,
  });
});
await upsert("writing_prompts", writing);

// ---- Speaking tests ----
const INTRO = {
  1: "Now I'd like to ask you some questions about yourself.",
  2: "Now I'm going to give you a topic. You have one minute to prepare. You can make notes if you wish.",
  3: "We've been talking about the topic of Part 2. Now let's discuss some more general questions.",
};
const speaking = [];
read("speaking/tests.json").forEach((t, i) => {
  const testId = uid(`speaking-test:${t.key}`);
  const common = { program: "ielts", test_id: testId, test_name: t.name, impromptu: false, ...ORIGINAL };
  t.part1.forEach((p, k) => speaking.push({
    ...common, id: uid(`speaking:${t.key}:1:${k}`), part: 1, topic: p.topic, category: p.category, examiner_intro: k === 0 ? INTRO[1] : null,
    questions: p.questions.map((text) => ({ text })), cue_card: null, toolkit: null, sort_order: i * 10 + k,
  }));
  speaking.push({
    ...common, id: uid(`speaking:${t.key}:2`), part: 2, topic: t.part2.title, category: t.part2.category, examiner_intro: INTRO[2],
    questions: [], cue_card: { title: t.part2.title, bullets: t.part2.bullets }, toolkit: null, sort_order: i * 10 + 5,
  });
  speaking.push({
    ...common, id: uid(`speaking:${t.key}:3`), part: 3, topic: t.part3.topic, category: t.part3.category, examiner_intro: INTRO[3],
    questions: t.part3.questions.map((text) => ({ text })), cue_card: null, toolkit: null, sort_order: i * 10 + 6,
  });
});

// ---- Impromptu ----
const imp = read("speaking/impromptu.json");
imp.topics.forEach((t, i) => {
  speaking.push({
    program: "ielts", test_id: null, test_name: null, impromptu: true, ...ORIGINAL,
    id: uid(`impromptu:${t.key}`), part: t.part, topic: t.topic ?? t.title, category: t.category, examiner_intro: null,
    questions: (t.questions ?? []).map((text) => ({ text })),
    cue_card: t.part === 2 ? { title: t.title, bullets: t.bullets } : null,
    toolkit: { framework: imp.frameworks[String(t.part)], phrases: t.phrases ?? [], linkers: t.linkers ?? [], openers: t.openers ?? [], try_phrases: t.try ?? t.linkers?.slice(0, 3) ?? [] },
    sort_order: 1000 + i,
  });
});
await upsert("speaking_prompts", speaking);
