// Checks the v4 daily topics in content/seed/daily-topics-v4/ against docs/specs/daily-topics-v2.md.
// Usage: node content/scripts/check-daily-topics-v4.mjs [--audio]   (--audio: every top-level sentence has its mp3)
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dir = path.join(root, "content/seed/daily-topics-v4");
const audioDir = path.join(root, "content/seed/daily-topics-audio");
const withAudio = process.argv.includes("--audio");
const TOPICS = 54;
const SKILLS = ["say", "understand", "polite"];
const REGISTERS = ["polite", "casual", "neutral"];

/** Same rule as `audio_name` in gen-dictation-audio.py. */
const audioName = (index, text) => `${index}-${createHash("sha1").update(text, "utf8").digest("hex").slice(0, 10)}.mp3`;
const words = (s) => s.trim().split(/\s+/).length;
const norm = (s) => s.toLowerCase().replace(/[’‘]/g, "'");

const errors = [];
const titles = new Set();
const longSentences = new Map(); // sentences of 8+ words (short social lines are shared on purpose) must not repeat across topics
const files = readdirSync(dir).filter((f) => /^[a-z0-9-]+\.json$/.test(f)).sort();
for (const file of files) {
  const slug = file.replace(/\.json$/, "");
  const err = (m) => errors.push(`${file}: ${m}`);
  const t = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
  for (const k of ["title", "title_vi", "group", "topic"]) if (!t[k]) err(`missing ${k}`);
  if (!["A1", "A2", "B1"].includes(t.cefr)) err("bad cefr");
  if (titles.has(t.title)) err(`duplicate title "${t.title}"`);
  titles.add(t.title);
  if (!Array.isArray(t.goals) || t.goals.length < 3 || t.goals.length > 4) err("goals must have 3-4 items");
  if ((t.lessons ?? []).length !== 3) { err("needs 3 lessons"); continue; }
  const flat = [];
  let total = 0;
  for (const [li, l] of t.lessons.entries()) {
    const at = (m) => err(`lesson ${li + 1}: ${m}`);
    if (l.kind !== ["phrases", "dialogue", "roleplay"][li]) at("wrong kind");
    if (!l.title || !l.title_vi) at("missing title");
    if ((l.speakers ?? []).length !== 2) at("needs 2 speakers");
    const lines = [...(l.phrases ?? []), ...(l.sentences ?? [])];
    if ((l.phrases ?? []).length && li !== 0) at("phrases only in lesson 1");
    if (li === 0 && !(l.phrases ?? []).length) at("lesson 1 needs phrases");
    for (const p of l.phrases ?? []) {
      if (!p.text || !p.vi || !p.use_vi) at(`incomplete phrase "${p.text}"`);
      if (!REGISTERS.includes(p.register)) at(`bad register "${p.register}"`);
      flat.push(p.text);
    }
    for (const s of l.sentences ?? []) {
      if (!s.text || !s.vi) at("sentence missing text or vi");
      flat.push(s.text);
    }
    const n = lines.length;
    const w = lines.reduce((a, s) => a + words(s.text ?? ""), 0);
    total += w;
    if (w < 160 || w > 250) at(`${w} words (need 160-250)`);
    if (n < 15 || n > 25) at(`${n} sentences (need 15-25)`);
    for (const s of lines) {
      if (words(s.text ?? "") > 20) at(`more than 20 words: "${s.text}"`);
      if (words(s.text ?? "") >= 8) {
        const key = norm(s.text);
        if (longSentences.has(key) && longSentences.get(key) !== slug) at(`sentence also in ${longSentences.get(key)}: "${s.text}"`);
        longSentences.set(key, slug);
      }
    }
    const body = norm(lines.map((s) => s.text).join(" "));
    const qs = l.questions ?? [];
    if (qs.length !== 6) at(`${qs.length} questions (need 6)`);
    for (const s of SKILLS) if (!qs.some((q) => q.skill === s)) at(`no question with skill ${s}`);
    for (const q of qs) {
      if (q.type !== "mcq" || !SKILLS.includes(q.skill) || !q.q || !q.explain_vi) at(`bad question "${q.q}"`);
      if ((q.options ?? []).length !== 4 || new Set(q.options).size !== 4) at(`needs 4 distinct options: "${q.q}"`);
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) at(`bad answer: "${q.q}"`);
      if (!q.evidence || !body.includes(norm(q.evidence))) at(`evidence not in lesson: "${q.evidence}"`);
    }
    const vocab = l.vocab ?? [];
    if (vocab.length < 6 || vocab.length > 8) at(`${vocab.length} vocab (need 6-8)`);
    for (const v of vocab) if (!v.vi || !new RegExp(`\\b${norm(v.word ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(body)) at(`vocab not in lesson: "${v.word}"`);
    if (!(l.est_minutes >= 20)) at("est_minutes < 20");
    if (li === 2) {
      const r = l.roleplay;
      if (!r?.partner || !r?.you || !(r.hints ?? []).length) at("roleplay incomplete");
      for (const h of r?.hints ?? []) {
        const s = (l.sentences ?? [])[h.line];
        if (!s || s.speaker !== r.you || !h.hint || !h.hint_vi) at(`bad roleplay hint at line ${h.line}`);
      }
      const sp = l.speak;
      if (!sp?.q || !sp?.q_vi || !sp?.sample || !sp?.sample_vi) at("speak incomplete");
    }
  }
  if (total < 480 || total > 750) err(`${total} words in total (need 480-750)`);
  const expect = flat;
  const got = (t.sentences ?? []).map((s) => s.text);
  if (JSON.stringify(expect) !== JSON.stringify(got)) err("top-level sentences differ from phrases + lesson sentences");
  for (const [i, s] of (t.sentences ?? []).entries()) {
    if (!s.vi) err(`sentence #${i}: missing vi`);
    if (withAudio && !existsSync(path.join(audioDir, slug, audioName(i, s.text)))) err(`sentence #${i}: no audio`);
  }
}
if (files.length !== TOPICS) errors.push(`${files.length} topics, need exactly ${TOPICS}`);
for (const e of errors) console.error(`✗ ${e}`);
console.log(`${files.length} topics, ${errors.length} problems`);
process.exit(errors.length ? 1 : 0);
