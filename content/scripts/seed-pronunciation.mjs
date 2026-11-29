// Loads the F8 pronunciation path (content/pronunciation/units/unit-<n>.json) into the Content project
// and uploads its audio (content/seed/pronunciation-audio/<hash>.mp3) to the `audio` bucket under pronunciation/.
// Ids are fixed (uid of "pron-unit:<n>", "pron-step:s<n>-<no>", "pron-item:s<n>-<no>:<position>"), so a rerun updates rows.
// Usage: node content/scripts/seed-pronunciation.mjs [--cloud]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { audioName, checkUnit, exampleAudioSource, itemAudioSource, itemTypes, uid } from "./pronunciation-format.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const unitsDir = path.join(root, "content/pronunciation/units");
const audioDir = path.join(root, "content/seed/pronunciation-audio");
const env = Object.fromEntries(
  readFileSync(path.join(root, "apps/web/.env.local"), "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const cloud = process.argv.includes("--cloud");
const prefix = cloud ? "CLOUD_SUPABASE" : "CONTENT_SUPABASE"; // one PROD project since 2026-11-23
const url = process.env[`${prefix}_URL`] ?? env[`${prefix}_URL`];
const key = process.env[`${prefix}_SERVICE_ROLE_KEY`] ?? env[`${prefix}_SERVICE_ROLE_KEY`];
if (!url || !key) throw new Error(`Missing ${prefix}_URL / ${prefix}_SERVICE_ROLE_KEY in apps/web/.env.local`);
const db = createClient(url, key, { auth: { persistSession: false } });
const ORIGINAL = { source: "original", license: "CC BY 4.0 (exam-prep, written by Claude)" };

const uploaded = new Set();
let missing = 0;
/** Uploads one clip once per run; returns its bucket path, or null when the clip was not generated yet. */
async function audioPath(source) {
  if (!source) return null;
  const name = audioName(source);
  const local = path.join(audioDir, name);
  if (!existsSync(local)) {
    missing += 1;
    return null;
  }
  const target = `pronunciation/${name}`;
  if (!uploaded.has(target)) {
    const { error } = await db.storage.from("audio").upload(target, readFileSync(local), { contentType: "audio/mpeg", upsert: true, cacheControl: "31536000" });
    if (error) throw new Error(`audio ${target}: ${error.message}`);
    uploaded.add(target);
  }
  return target;
}

async function upsert(table, rows) {
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await db.from(table).upsert(rows.slice(i, i + 500), { onConflict: "id,version" });
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  console.log(`${cloud ? "cloud" : "local"} ${table}: ${rows.length}`);
}

const units = [];
const steps = [];
const items = [];
const files = readdirSync(unitsDir).filter((f) => /^unit-\d\.json$/.test(f)).sort();
for (const file of files) {
  const unit = JSON.parse(readFileSync(path.join(unitsDir, file), "utf8"));
  const errors = checkUnit(unit, Number(file.match(/\d/)[0]));
  if (errors.length) throw new Error(`${file}:\n  ${errors.join("\n  ")}\n(run node content/scripts/check-pronunciation.mjs)`);
  const unitId = uid(`pron-unit:${unit.unit}`);
  units.push({ id: unitId, unit_no: unit.unit, name_vi: unit.name_vi, name_en: unit.name_en, ...ORIGINAL });
  for (const step of unit.steps) {
    const code = `s${unit.unit}-${step.no}`;
    const stepId = uid(`pron-step:${code}`);
    const cards = [];
    for (const card of step.cards ?? []) {
      const examples = [];
      for (const ex of card.examples) examples.push({ ...ex, audio_path: await audioPath(exampleAudioSource(ex)) });
      cards.push({ ...card, examples });
    }
    steps.push({
      id: stepId, unit_id: unitId, unit_no: unit.unit, step_no: step.no, code, kind: step.kind, title_vi: step.title_vi, title_en: step.title_en,
      minutes: step.minutes, cards, item_types: itemTypes(step.items), item_count: (step.items ?? []).length, ...ORIGINAL,
    });
    for (const [position, item] of (step.items ?? []).entries()) {
      items.push({ id: uid(`pron-item:${code}:${position}`), step_id: stepId, step_code: code, position, type: item.type, body: item, audio_path: await audioPath(itemAudioSource(item)), ...ORIGINAL });
    }
  }
}
await upsert("pronunciation_units", units);
await upsert("pronunciation_steps", steps);
await upsert("pronunciation_items", items);
console.log(`${cloud ? "cloud" : "local"} pronunciation audio: ${uploaded.size} uploaded, ${missing} missing (run scripts/gen-pronunciation-audio.sh)`);
