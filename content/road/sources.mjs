// Content the learning road points at: every real id a curriculum ref may name. Shared by build.mjs and validate.mjs.
// Ref format `<namespace>:<id>`; see REF_NAMESPACES below.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parsePlan } from "../scripts/word-groups/check-plan.mjs";
import { CEFR_ORDER, groupsDir, jsonlFiles, readJsonl, root, rootsDir } from "../scripts/word-groups/lib.mjs";

const seed = path.join(root, "content/seed");
const batches = path.join(root, "content/vocab/batches");
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

/** IELTS question types the road teaches; `skill` is where the Format tier practises them. */
export const QUESTION_TYPES = {
  note_completion: { name_vi: "Điền ghi chú, phiếu" },
  multiple_choice: { name_vi: "Chọn đáp án đúng" },
  map_labelling: { name_vi: "Điền tên trên bản đồ, sơ đồ" },
  matching: { name_vi: "Nối thông tin" },
  sentence_completion: { name_vi: "Điền cho đủ câu" },
  summary_completion: { name_vi: "Điền đoạn tóm tắt" },
  table_completion: { name_vi: "Điền bảng" },
  flow_chart_completion: { name_vi: "Điền sơ đồ các bước" },
  diagram_labelling: { name_vi: "Điền tên trên hình vẽ" },
  true_false_not_given: { name_vi: "Đúng / Sai / Không có thông tin" },
  yes_no_not_given: { name_vi: "Có / Không / Không nói tới" },
  matching_headings: { name_vi: "Chọn tiêu đề cho đoạn" },
  matching_information: { name_vi: "Tìm đoạn có thông tin" },
  short_answer: { name_vi: "Trả lời ngắn" },
};
export const SKILLS = ["listening", "reading"];
export const MISTAKE_AREAS = ["all", "writing", "speaking", "reading", "listening"];

/** Rows of a regrouped part file (`cov-N-groups.md` table or `cov-N-groups.tsv`): [{ part, slug, type, cefr, topic, words, title_vi }]. */
function parseRegroup(file, part) {
  const text = readFileSync(file, "utf8");
  const tsv = file.endsWith(".tsv");
  const lines = text.split("\n").filter((l) => (tsv ? l.includes("\t") : l.startsWith("|")));
  const cells = (l) => (tsv ? l.split("\t") : l.split("|").slice(1, -1)).map((c) => c.trim());
  const header = cells(lines[0]);
  const col = (name) => header.indexOf(name);
  return lines
    .slice(1)
    .map(cells)
    .filter((c) => c.length === header.length && !/^-+$/.test(c[0]))
    .map((c) => {
      const slug = c[col("slug")];
      return {
        part,
        slug,
        type: col("type") >= 0 ? c[col("type")] : "topic",
        cefr: col("cefr") >= 0 ? c[col("cefr")] : slug.split("-")[0].toUpperCase(),
        topic: c[col("topic")],
        words: c[col("words")].split(",").map((w) => w.trim()),
        title_vi: col("title_vi") >= 0 ? c[col("title_vi")] : null,
      };
    });
}

/** Word flags from coverage-gap.tsv: Map "lemma:pos" → { awl, tests }. */
function loadWordFlags() {
  const file = path.join(batches, "coverage-gap.tsv");
  const flags = new Map();
  if (!existsSync(file)) return flags;
  const [head, ...rows] = readFileSync(file, "utf8").trim().split("\n");
  const h = head.split("\t");
  for (const row of rows) {
    const c = row.split("\t");
    flags.set(`${c[h.indexOf("word")]}:${c[h.indexOf("pos")]}`, { awl: Boolean(c[h.indexOf("awl")]), tests: Number(c[h.indexOf("tests")]) || 0 });
  }
  return flags;
}

/**
 * Every word group: plan-v2 + plan-v3, where a `cov-N` part with a regroup file (`cov-N-groups.md|tsv`) is replaced by that file,
 * then written groups (content/seed/vocab/groups) override plan rows of the same slug. Map slug → group.
 */
export function loadGroups() {
  const groups = new Map();
  const add = (g, origin) => groups.set(g.slug, { ...groups.get(g.slug), ...g, origin: groups.get(g.slug)?.origin ?? origin });
  for (const r of parsePlan(readFileSync(path.join(batches, "plan-v2.md"), "utf8"))) add(r, "plan-v2");
  const v3 = parsePlan(readFileSync(path.join(batches, "plan-v3.md"), "utf8"));
  const regrouped = new Map();
  for (const f of readdirSync(batches)) {
    const m = f.match(/^(cov-\d+)-groups\.(md|tsv)$/);
    if (m) regrouped.set(m[1], parseRegroup(path.join(batches, f), m[1]));
  }
  for (const r of v3) if (!regrouped.has(r.part)) add(r, r.part.startsWith("roots") ? "roots" : "cov");
  for (const rows of regrouped.values()) for (const r of rows) add(r, "cov");
  for (const f of jsonlFiles(groupsDir)) {
    for (const { value } of readJsonl(f)) {
      if (!value?.slug) continue;
      const origin = path.basename(f).startsWith("pilot") ? "pilot" : "written";
      add({ slug: value.slug, type: value.type, cefr: value.cefr, topic: value.topic, words: value.words, title_vi: value.title_vi ?? null, written: true }, origin);
    }
  }
  const flags = loadWordFlags();
  const roots = new Map();
  for (const f of jsonlFiles(rootsDir)) for (const { value } of readJsonl(f)) if (value?.kind === "root" || (value?.id && !value.kind)) roots.set(value.id, { form: value.form, meaning_vi: value.meaning_vi });
  for (const g of groups.values()) {
    const rootId = g.slug.split("-root-")[1]?.split("-")[0];
    if (rootId && roots.has(rootId)) g.root = roots.get(rootId);
    g.cefrRank = CEFR_ORDER.indexOf(g.cefr);
    g.score = g.words.reduce((s, w) => s + (flags.get(w)?.awl ? 2 : 0) + (flags.get(w)?.tests ? 1 : 0), 0);
  }
  return groups;
}

/** Grammar topics (tiers.json): Map "tier/topic" → { tier, slug, name_vi, lessons: [{ n, name_vi, focus }] }. */
export function loadGrammar() {
  const tiers = readJson(path.join(seed, "grammar/tiers.json")).tiers;
  const topics = new Map();
  for (const t of tiers) {
    for (const topic of t.topics) {
      const file = path.join(seed, "grammar", t.code, `${topic.slug}.json`);
      const lessons = existsSync(file) ? readJson(file).lessons.map((l, i) => ({ n: i + 1, name_vi: l.name_vi, focus: l.focus })) : [];
      topics.set(`${t.code}/${topic.slug}`, { tier: t.code, slug: topic.slug, name_vi: topic.name_vi, lessons });
    }
  }
  return topics;
}

/** F8 steps: Map "s<stage>-<no>" → { id, stage, stageName, no, kind: learn|review|check, title_vi, goal_vi }. */
export function loadPronunciation() {
  const steps = new Map();
  for (const st of readJson(path.join(root, "content/road/pronunciation-steps.json")).stages) {
    st.steps.forEach((s, i) => {
      const kind = i === st.steps.length - 1 ? "check" : st.stage > 0 && i === 0 ? "review" : "learn";
      const id = `s${st.stage}-${i + 1}`;
      steps.set(id, { id, stage: st.stage, stageName: st.name_vi, no: i + 1, kind, ...s });
    });
  }
  return steps;
}

const jsonFiles = (dir) => readdirSync(dir).filter((f) => f.endsWith(".json")).sort();

export function loadDictation() {
  const dir = path.join(seed, "dictation");
  return new Map(jsonFiles(dir).map((f) => { const j = readJson(path.join(dir, f)); return [f.slice(0, -5), { cefr: j.cefr, title: j.title, title_vi: j.title_vi, topic: j.topic }]; }));
}

/** IELTS tests: Map file → { skill, module, sections: [{ no, title, groups: [{ id, type, count }] }] }. */
export function loadTests() {
  const dir = path.join(seed, "ielts-tests");
  return new Map(jsonFiles(dir).map((f) => {
    const j = readJson(path.join(dir, f));
    const sections = j.body.sections.map((s, i) => ({ no: i + 1, title: s.title, groups: s.groups.map((g) => ({ id: g.id, type: g.type, count: g.questions.length })) }));
    return [f.slice(0, -5), { skill: j.skill, module: j.module, title: j.title, sections }];
  }));
}

export function loadWriting() {
  return new Map(readJson(path.join(seed, "writing/tests.json")).map((t) => [t.key, { variant: t.variant, topic: t.topic, task1: t.task1?.type, task2: t.task2?.type }]));
}

/** Speaking: tests (s1…, parts 1–3) + Impromptu topics (i1-1…). Map key → { part?, topics[], title }. */
export function loadSpeaking() {
  const map = new Map();
  for (const t of readJson(path.join(seed, "speaking/tests.json"))) {
    map.set(`${t.key}#part1`, { part: 1, title: t.part1.map((p) => p.topic).join(", ") });
    map.set(`${t.key}#part2`, { part: 2, title: t.part2.title });
    map.set(`${t.key}#part3`, { part: 3, title: t.part3?.topic ?? t.part2.title });
  }
  for (const t of readJson(path.join(seed, "speaking/impromptu.json")).topics) map.set(t.key, { part: t.part, title: t.topic ?? t.title });
  return map;
}

export function loadSources() {
  return {
    groups: loadGroups(),
    grammar: loadGrammar(),
    pronunciation: loadPronunciation(),
    dictation: loadDictation(),
    tests: loadTests(),
    writing: loadWriting(),
    speaking: loadSpeaking(),
  };
}

export const CEFR_LEVELS = ["A1", "A2", "B1", "B2"];

/** null when `ref` names real content, else why not. */
export function checkRef(ref, src, { units = 0, milestones = 0 } = {}) {
  const i = ref.indexOf(":");
  if (i < 0) return "no namespace";
  const ns = ref.slice(0, i);
  const id = ref.slice(i + 1);
  switch (ns) {
    case "group":
      return src.groups.has(id) ? null : "no such word group";
    case "grammar": {
      const [topic, lesson] = id.split("#");
      const t = src.grammar.get(topic);
      if (!t) return "no such grammar topic";
      if (lesson !== undefined && !(Number(lesson) >= 1 && Number(lesson) <= t.lessons.length)) return `lesson ${lesson} not written (topic has ${t.lessons.length})`;
      return null;
    }
    case "pron":
      return src.pronunciation.has(id) ? null : "no such F8 step";
    case "dictation":
      return src.dictation.has(id) ? null : "no such dictation";
    case "test": {
      const [file, part] = id.split("#");
      const t = src.tests.get(file);
      if (!t) return "no such test";
      if (part === undefined) return null;
      if (/^s\d+$/.test(part)) return t.sections.some((s) => `s${s.no}` === part) ? null : "no such section";
      return t.sections.some((s) => s.groups.some((g) => g.id === part)) ? null : "no such question group";
    }
    case "qtype": {
      const [skill, code] = id.split("/");
      return SKILLS.includes(skill) && QUESTION_TYPES[code] ? null : "no such question type";
    }
    case "writing": {
      const [key, task] = id.split("#");
      return src.writing.has(key) && ["task1", "task2"].includes(task) ? null : "no such writing task";
    }
    case "speaking":
      return src.speaking.has(id) ? null : "no such speaking prompt";
    case "graded": {
      const [skill, level] = id.split("/");
      return SKILLS.includes(skill) && CEFR_LEVELS.includes(level) ? null : "graded ref must be <listening|reading>/<A1..B2>";
    }
    case "mistakes":
      return MISTAKE_AREAS.includes(id) ? null : "no such mistake log";
    case "check": {
      const n = Number(id.replace(/^unit-/, ""));
      return id.startsWith("unit-") && n >= 1 && n <= units ? null : "no such unit";
    }
    case "milestone":
      return Number(id) >= 1 && Number(id) <= milestones ? null : "no such milestone";
    default:
      return `unknown namespace ${ns}`;
  }
}

// ---- Word bases: a derived word must not be taught before its base (able → unable, care → careful) ----
const PREFIXES = ["un", "in", "im", "il", "ir", "dis", "mis", "non", "re", "over", "under", "pre", "inter", "counter", "anti", "out", "sub", "super", "co"];
const SUFFIXES = [["ily", "y"], ["iness", "y"], ["ly", ""], ["ness", ""], ["ment", ""], ["ful", ""], ["less", ""], ["able", ""], ["able", "e"], ["ation", ""], ["ation", "e"], ["ion", ""], ["ion", "e"], ["er", ""], ["er", "e"]];

/** Lemmas in `known` that `lemma` is built from by one prefix or suffix. */
export function basesOf(lemma, known) {
  const out = new Set();
  for (const p of PREFIXES) if (lemma.startsWith(p) && lemma.length - p.length >= 3 && known.has(lemma.slice(p.length))) out.add(lemma.slice(p.length));
  for (const [suf, add] of SUFFIXES) {
    if (!lemma.endsWith(suf)) continue;
    const base = lemma.slice(0, -suf.length) + add;
    if (base.length >= 3 && base !== lemma && known.has(base)) out.add(base);
  }
  return [...out];
}
