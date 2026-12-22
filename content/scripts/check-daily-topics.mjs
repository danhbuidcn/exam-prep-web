// Checks the daily shadowing topics in content/seed/daily-topics/: count, sentence count, no duplicates, A1–A2, short lines.
// Usage: node content/scripts/check-daily-topics.mjs [--audio]   (--audio: every sentence has its mp3 in content/seed/daily-topics-audio/)
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(root, "content/seed/daily-topics");
const audioDir = path.join(root, "content/seed/daily-topics-audio");
const withAudio = process.argv.includes("--audio");
const MIN_TOPICS = 50;
const MIN_SENTENCES = 5;
const MAX_WORDS = 12;

/** Same rule as `audio_name` in gen-dictation-audio.py. */
const audioName = (index, text) => `${index}-${createHash("sha1").update(text, "utf8").digest("hex").slice(0, 10)}.mp3`;

const errors = [];
const titles = new Set();
const sentences = new Set();
const files = readdirSync(dir).filter((f) => /^\d\d-[a-z0-9-]+\.json$/.test(f)).sort();
for (const file of files) {
  const t = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
  const slug = file.replace(/\.json$/, "");
  if (!t.title || !t.title_vi || !t.topic) errors.push(`${file}: missing title, title_vi or topic`);
  if (!["A1", "A2"].includes(t.cefr)) errors.push(`${file}: cefr must be A1 or A2`);
  if (titles.has(t.title)) errors.push(`${file}: duplicate title "${t.title}"`);
  titles.add(t.title);
  if ((t.sentences ?? []).length < MIN_SENTENCES) errors.push(`${file}: fewer than ${MIN_SENTENCES} sentences`);
  for (const [i, s] of (t.sentences ?? []).entries()) {
    if (!s.text || !s.vi) errors.push(`${file}#${i}: missing text or vi`);
    else {
      if (s.text.split(/\s+/).length > MAX_WORDS) errors.push(`${file}#${i}: more than ${MAX_WORDS} words`);
      if (sentences.has(s.text)) errors.push(`${file}#${i}: duplicate sentence "${s.text}"`);
      sentences.add(s.text);
      if (withAudio && !existsSync(path.join(audioDir, slug, audioName(i, s.text)))) errors.push(`${file}#${i}: no audio (run scripts/gen-dictation-audio.sh)`);
    }
  }
}
if (files.length < MIN_TOPICS) errors.push(`only ${files.length} topics, need at least ${MIN_TOPICS}`);
for (const e of errors) console.error(`✗ ${e}`);
console.log(`${files.length} topics, ${sentences.size} sentences, ${errors.length} problems`);
process.exit(errors.length ? 1 : 0);
