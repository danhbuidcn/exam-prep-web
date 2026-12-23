// Loads S3 content into the content tables: words, decks, grammar, dictation, collocations, phrasal verbs, ideas.
// Ids are derived from stable names (uuid from sha1), so a rerun updates rows instead of adding new ones.
// Usage: node content/scripts/seed-s3.mjs [--cloud] [--only words,decks,grammar,dictation,daily-topics,extras]
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const seed = path.join(root, "content/seed");
const env = Object.fromEntries(
  readFileSync(path.join(root, "apps/web/.env.local"), "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const cloud = process.argv.includes("--cloud");
const onlyArg = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
const run = (part) => !onlyArg || onlyArg.includes(part);
const urlName = cloud ? "CLOUD_SUPABASE_URL" : "NEXT_PUBLIC_SUPABASE_URL";
const keyName = cloud ? "CLOUD_SUPABASE_SERVICE_ROLE_KEY" : "SUPABASE_SERVICE_ROLE_KEY";
const url = process.env[urlName] ?? env[urlName];
const key = process.env[keyName] ?? env[keyName];
if (!url || !key) throw new Error(`Missing ${urlName} / ${keyName} (environment or apps/web/.env.local)`);
const db = createClient(url, key, { auth: { persistSession: false } });

/** Stable uuid (v5-style layout) from a name. */
export function uid(name) {
  const h = createHash("sha1").update(`exam-prep:${name}`).digest("hex");
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
/** Sentence audio file name: index + text hash, never the text (same rule as gen-dictation-audio.py). */
export function dictationAudioName(index, text) {
  return `${index}-${createHash("sha1").update(text, "utf8").digest("hex").slice(0, 10)}.mp3`;
}
const read = (file) =>JSON.parse(readFileSync(file, "utf8"));
const ORIGINAL = { source: "original", license: "CC BY 4.0 (exam-prep, written by Claude)" };

async function upsert(table, rows, onConflict = "id,version") {
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await db.from(table).upsert(rows.slice(i, i + 500), { onConflict });
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  console.log(`${cloud ? "cloud" : "local"} ${table}: ${rows.length}`);
}

// ---- Words ----
const vocabFile = existsSync(path.join(root, "content/vocab/a1-b1.vi.jsonl")) ? "a1-b1.vi.jsonl" : "a1-b1.jsonl";
// A1-B1 (CEFR-J + Wiktionary + Tatoeba) + B2 (CEFR-J) + curated extras; the last two are optional files.
const sourceWords = [vocabFile, "b2.jsonl", "extra.jsonl"]
  .filter((f) => existsSync(path.join(root, "content/vocab", f)))
  .flatMap((f) => readFileSync(path.join(root, "content/vocab", f), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)));
const wordRows = sourceWords.map((w) => ({
  id: uid(`word:${w.word}:${w.pos}`),
  lemma: w.word,
  pos: w.pos,
  cefr: w.cefr,
  variants: w.variants ?? [],
  ngsl_rank: w.ngsl_rank,
  ipa_us: w.ipa_us,
  definition_en: w.definition_en,
  example_en: w.example_en,
  meaning_vi: w.meaning_vi ?? null,
  topic: w.topic ?? null,
  is_ready: Boolean(w.meaning_vi || w.definition_en),
  source: (w.sources ?? []).join(","),
  license: "CC BY-SA 4.0 (CEFR-J, Wiktionary, Tatoeba, NGSL)",
  tatoeba_id: w.tatoeba_id == null ? null : String(w.tatoeba_id),
}));
if (run("words")) await upsert("words", wordRows);

// ---- Decks: CEFR × topic, ≤ 50 words, most common first ----
if (run("decks")) {
  const groups = new Map();
  for (const w of wordRows.filter((w) => w.topic && w.is_ready)) {
    const k = `${w.cefr}|${w.topic}`;
    groups.set(k, [...(groups.get(k) ?? []), w]);
  }
  const decks = [];
  const deckWords = [];
  let order = 0;
  for (const [k, list] of [...groups.entries()].sort()) {
    const [cefr, topic] = k.split("|");
    list.sort((a, b) => (a.ngsl_rank ?? 1e9) - (b.ngsl_rank ?? 1e9) || a.lemma.localeCompare(b.lemma));
    for (let part = 0; part * 50 < list.length; part++) {
      const slug = `${cefr.toLowerCase()}-${topic}${part ? `-${part + 1}` : ""}`;
      const id = uid(`deck:ielts:${slug}`);
      decks.push({ id, program: "ielts", slug, title: `${topic} ${cefr}${part ? ` (${part + 1})` : ""}`, cefr, topic, sort_order: order++ });
      list.slice(part * 50, part * 50 + 50).forEach((w, i) => deckWords.push({ deck_id: id, word_id: w.id, sort_order: i }));
    }
  }
  await upsert("decks", decks);
  const { error } = await db.from("deck_words").delete().in("deck_id", decks.map((d) => d.id));
  if (error) throw new Error(`deck_words: ${error.message}`);
  await upsert("deck_words", deckWords, "deck_id,word_id");
}

// ---- Grammar ----
if (run("grammar")) {
  const catalog = read(path.join(seed, "grammar/tiers.json"));
  const tiers = [];
  const topics = [];
  const lessons = [];
  const exercises = [];
  catalog.tiers.forEach((tier, ti) => {
    const tierId = uid(`grammar-tier:ielts:${tier.code}`);
    tiers.push({ id: tierId, program: "ielts", code: tier.code, name_en: tier.name_en, name_vi: tier.name_vi, band_label: tier.band_label, sort_order: ti });
    const tierLessons = [];
    tier.topics.forEach((topic, pi) => {
      const topicId = uid(`grammar-topic:${tier.code}:${topic.slug}`);
      topics.push({ id: topicId, tier_id: tierId, slug: topic.slug, name_en: topic.name_en, name_vi: topic.name_vi, band_chip: tier.band_label, skills: topic.skills, sort_order: pi });
      const file = path.join(seed, "grammar", tier.code, `${topic.slug}.json`);
      if (topic.lessons === 0 || !existsSync(file)) return;
      read(file).lessons.forEach((l, li) => {
        const lessonId = uid(`grammar-lesson:${topic.slug}:${l.slug}`);
        lessons.push({
          id: lessonId, topic_id: topicId, tier_id: tierId, slug: l.slug, name_en: l.name_en, name_vi: l.name_vi, kind: "lesson",
          focus: l.focus, content_vi: l.content_vi, content_en: l.content_en, high_band_examples: l.high_band_examples, set_lesson_ids: [],
          status: "ready", sort_order: li, ...ORIGINAL,
        });
        const rows = l.exercises.map((e, ei) => ({
          id: uid(`grammar-exercise:${topic.slug}:${l.slug}:${ei}`), lesson_id: lessonId, sort_order: ei, type: e.type, prompt: e.prompt,
          options: e.options ?? null, answers: e.answers, already_correct: Boolean(e.already_correct),
          explanation_vi: e.explanation_vi, explanation_en: e.explanation_en ?? null, use_in_check: false,
        }));
        exercises.push(...rows);
        exercises.push({
          id: uid(`grammar-check:${topic.slug}:${l.slug}`), lesson_id: lessonId, sort_order: 1000, type: "recognition", prompt: l.check.prompt,
          options: l.check.options, answers: ["ABCD"[l.check.answer]], already_correct: false, explanation_vi: null, explanation_en: null, use_in_check: true,
        });
        tierLessons.push({ id: lessonId, name: l.name_en, rows });
      });
    });
    // Mixed practice sets (F4): only for tiers with all their lessons written. Each set mixes 3–4 lessons, 12 questions.
    if (!tierLessons.length || tier.topics.some((t) => t.lessons === 0)) return;
    for (let s = 0; s < tier.sets; s++) {
      const size = tierLessons.length >= tier.sets * 4 ? 4 : 3;
      const start = Math.floor((s * tierLessons.length) / tier.sets);
      const sources = Array.from({ length: size }, (_, i) => tierLessons[(start + i) % tierLessons.length]);
      const setId = uid(`grammar-set:${tier.code}:${s + 1}`);
      lessons.push({
        id: setId, topic_id: null, tier_id: tierId, slug: `set-${s + 1}`, name_en: `Mixed practice ${s + 1}`, name_vi: `Luyện tập tổng hợp ${s + 1}`,
        kind: "set", set_lesson_ids: sources.map((x) => x.id), high_band_examples: [], focus: null, content_vi: null, content_en: null, status: "ready", sort_order: 100 + s, ...ORIGINAL,
      });
      const picked = [];
      for (let q = 0; picked.length < 12; q++) {
        const src = sources[q % sources.length];
        const row = src.rows[(Math.floor(q / sources.length) * 5 + s) % src.rows.length];
        if (!picked.includes(row)) picked.push(row);
      }
      picked.forEach((row, i) => exercises.push({ ...row, id: uid(`grammar-set-exercise:${tier.code}:${s + 1}:${i}`), lesson_id: setId, sort_order: i }));
    }
  });
  await upsert("grammar_tiers", tiers);
  await upsert("grammar_topics", topics);
  await upsert("grammar_lessons", lessons);
  await upsert("grammar_exercises", exercises);
}

// ---- Dictation ----
if (run("dictation")) {
  const dir = path.join(seed, "dictation");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : [];
  const rows = [];
  let uploaded = 0;
  let missing = 0;
  for (const [i, f] of files.entries()) {
    const d = read(path.join(dir, f));
    const slug = f.replace(/\.json$/, "");
    const id = uid(`dictation:ielts:${slug}`);
    const sentences = [];
    for (const [n, s] of d.sentences.entries()) {
      // Audio from content/scripts/gen-dictation-audio.py; stored as audio/dictation/<id>/<n>-<hash>.mp3.
      const name = dictationAudioName(n, s.text);
      const local = path.join(seed, "dictation-audio", slug, name);
      let audioPath = null;
      if (existsSync(local)) {
        audioPath = `dictation/${id}/${name}`;
        const { error } = await db.storage.from("audio").upload(audioPath, readFileSync(local), { contentType: "audio/mpeg", upsert: true, cacheControl: "31536000" });
        if (error) throw new Error(`audio ${audioPath}: ${error.message}`);
        uploaded += 1;
      } else missing += 1;
      sentences.push({ text: s.text, blanks: s.blanks, variants: s.variants ?? {}, vi: s.vi, audio_path: audioPath, start_ms: null, end_ms: null });
    }
    rows.push({ id, program: "ielts", title: d.title, title_vi: d.title_vi, cefr: d.cefr, topic: d.topic, sentences, sort_order: i, ...ORIGINAL });
  }
  await upsert("dictation_items", rows);
  console.log(`${cloud ? "cloud" : "local"} dictation audio: ${uploaded} uploaded, ${missing} missing (run scripts/gen-dictation-audio.sh)`);
}

// ---- Daily topics (page "Hằng ngày"): dictation_items rows with source "daily-topic"; v4 = goals + 3 lessons ----
const TOPIC_GROUPS = {
  "Chào hỏi & làm quen": "greetings",
  "Sức khoẻ": "health",
  "Mua sắm": "shopping",
  "Đi lại": "travel",
  "Ăn uống": "food",
  "Công việc": "work",
  "Nhà ở & dịch vụ": "home",
  "Quan hệ & xã giao": "social",
  "Giải trí & bạn bè": "fun",
};
if (run("daily-topics")) {
  const dir = path.join(seed, "daily-topics-v4");
  const topics = (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort() : []).map((f) => ({ slug: f.replace(/\.json$/, ""), d: read(path.join(dir, f)) }));
  const groupOrder = Object.keys(TOPIC_GROUPS);
  topics.sort((a, b) => groupOrder.indexOf(a.d.group) - groupOrder.indexOf(b.d.group));
  const rows = [];
  let uploaded = 0;
  let missing = 0;
  for (const [i, { slug, d }] of topics.entries()) {
    const id = uid(`daily-topic:ielts:${slug}`);
    if (!TOPIC_GROUPS[d.group]) throw new Error(`${slug}: unknown group ${d.group}`);
    // mp3 order = for each lesson: its phrases, then its sentences (same as the flat list below)
    let n = 0;
    const withAudio = (item, lesson) => {
      const name = dictationAudioName(n, item.text);
      n += 1;
      const local = path.join(seed, "daily-topics-audio", slug, name);
      if (!existsSync(local)) {
        missing += 1;
        return { ...item, audio_path: null, lesson };
      }
      return { ...item, audio_path: `daily-topics/${id}/${name}`, lesson, local };
    };
    const lessons = d.lessons.map((lesson, li) => ({
      ...lesson,
      phrases: lesson.phrases?.map((p) => withAudio(p, li)),
      sentences: lesson.sentences.map((s) => withAudio(s, li)),
    }));
    const flat = lessons.flatMap((lesson) => [...(lesson.phrases ?? []), ...lesson.sentences]);
    for (const item of flat) {
      if (!item.local) continue;
      const { error } = await db.storage.from("audio").upload(item.audio_path, readFileSync(item.local), { contentType: "audio/mpeg", upsert: true, cacheControl: "31536000" });
      if (error) throw new Error(`audio ${item.audio_path}: ${error.message}`);
      uploaded += 1;
    }
    const sentences = flat.map((s) => ({ text: s.text, blanks: [], variants: {}, vi: s.vi, audio_path: s.audio_path, lesson: s.lesson, start_ms: null, end_ms: null }));
    const clean = lessons.map((lesson) => ({
      ...lesson,
      phrases: lesson.phrases?.map(({ local, ...p }) => p),
      sentences: lesson.sentences.map(({ local, ...s }) => s),
    }));
    rows.push({ id, program: "ielts", title: d.title, title_vi: d.title_vi, cefr: d.cefr, topic: TOPIC_GROUPS[d.group], goals: d.goals, lessons: clean, sentences, sort_order: i, ...ORIGINAL, source: "daily-topic" });
  }
  await upsert("dictation_items", rows);
  console.log(`${cloud ? "cloud" : "local"} daily-topics: ${rows.length} topics, audio ${uploaded} uploaded, ${missing} missing`);
}

// ---- Collocations, phrasal verbs, ideas ----
if (run("extras")) {
  const byLemma = new Map();
  for (const w of wordRows) if (!byLemma.has(w.lemma)) byLemma.set(w.lemma, w.id);
  const file = (name) => path.join(seed, "vocab", name);
  if (existsSync(file("collocations.json"))) {
    await upsert("collocations", read(file("collocations.json")).map((c, i) => ({
      id: uid(`collocation:${c.phrase}`), phrase: c.phrase, topic: c.topic, meaning_vi: c.meaning_vi, example: c.example, cefr: c.cefr,
      word_ids: c.phrase.toLowerCase().split(/\s+/).map((t) => byLemma.get(t)).filter(Boolean), sort_order: i, ...ORIGINAL,
    })));
  }
  if (existsSync(file("phrasal-verbs.json"))) {
    await upsert("phrasal_verbs", read(file("phrasal-verbs.json")).map((p) => ({
      id: uid(`phrasal:${p.phrase}`), phrase: p.phrase, verb: p.verb, particle: p.particle, topic: p.topic ?? null, pattern: p.pattern ?? null,
      type: p.type, register: p.register, formal_alt: p.formal_alt ?? null, band: p.band ?? null, senses: p.senses, freq_rank: p.freq_rank ?? null, ...ORIGINAL,
    })));
  }
  if (existsSync(file("ideas.json"))) {
    await upsert("ideas", read(file("ideas.json")).map((x, i) => ({
      id: uid(`idea:${x.topic}:${i}`), topic: x.topic, side: x.side, claim: x.claim, reason: x.reason, example: x.example,
      explanation_vi: x.explanation_vi, band: x.band, use_for: x.use_for, sort_order: i, ...ORIGINAL,
    })));
  }
}
