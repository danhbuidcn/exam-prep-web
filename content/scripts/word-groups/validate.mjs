// Checks word-group batches (entries/*.jsonl + groups/*.jsonl) before they are merged or seeded.
// Usage: node content/scripts/word-groups/validate.mjs [batch ...]   (no batch = all; duplicates are always checked across all files)
// Exit code 1 when there is any error. Format: content/seed/vocab/word-groups-format.md
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CEFR_ORDER, REGISTERS, TOPICS, containsForm, countWords, entriesDir, groupsDir, hasVietnamese, ipaStyleProblems, isIpa, jsonlFiles,
  loadWordsTable, parseMarks, readJsonl, stripMarks, wordForms,
} from "./lib.mjs";

const isText = (v) => typeof v === "string" && v.trim().length > 0;
const words = (s) => s.trim().split(/\s+/).length;

/**
 * @param {{ entries: {file,line,value?,error?}[], groups: {file,line,value?,error?}[], words: Map<string, {cefr}>, only?: Set<string> }} input
 *   `only` = files to report on (others are loaded for cross-file checks only).
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function validate({ entries, groups, words: table, only }) {
  const errors = [];
  const warnings = [];
  const report = (item) => !only || only.has(item.file);
  const at = (item, label) => `${path.basename(item.file)}:${item.line} ${label}`;

  // ---- Entries ----
  const entryByKey = new Map();
  for (const item of entries) {
    const say = (msg) => report(item) && errors.push(`${at(item, item.value?.lemma ?? "?")}: ${msg}`);
    const warn = (msg) => report(item) && warnings.push(`${at(item, item.value?.lemma ?? "?")}: ${msg}`);
    if (item.error) { say(`invalid JSON (${item.error})`); continue; }
    const e = item.value;
    const key = `${e.lemma}:${e.pos}`;
    if (entryByKey.has(key)) say(`duplicate entry ${key} (first at ${at(entryByKey.get(key).item, "")})`);
    else entryByKey.set(key, { item, entry: e });
    const row = table.get(key);
    if (!row) say(`${key} is not in the words table`);
    else if (row.cefr !== e.cefr) say(`cefr ${e.cefr} differs from words table (${row.cefr})`);
    for (const f of ["ipa_uk", "ipa_us"]) {
      if (!isIpa(e[f])) say(`${f} "${e[f]}" is not /IPA/`);
      else for (const p of ipaStyleProblems(e[f], f.slice(4))) say(`${f} "${e[f]}": ${p}`);
    }
    if (e.forms !== undefined && !(Array.isArray(e.forms) && e.forms.every(isText))) say(`forms must be a list of strings`);
    const forms = wordForms(e.lemma ?? "", e.pos, e.forms ?? []);

    if (!Array.isArray(e.senses) || e.senses.length < 1 || e.senses.length > 3) say(`senses must have 1-3 items`);
    const seenExamples = new Set();
    (e.senses ?? []).forEach((s, si) => {
      const p = `senses[${si}]`;
      if (!isText(s.definition_en)) say(`${p}.definition_en missing`);
      else {
        if (words(s.definition_en) > 20) say(`${p}.definition_en has ${words(s.definition_en)} words (max 20)`);
        if (/\.$/.test(s.definition_en.trim())) warn(`${p}.definition_en ends with a full stop`);
        if (e.lemma.length > 3 && containsForm(s.definition_en, forms)) warn(`${p}.definition_en uses the headword`);
      }
      if (!hasVietnamese(s.meaning_vi)) say(`${p}.meaning_vi missing or not Vietnamese`);
      if (["verb", "adjective"].includes(e.pos) && !isText(s.pattern)) say(`${p}.pattern missing (required for ${e.pos})`);
      if (s.pattern !== null && s.pattern !== undefined && !isText(s.pattern)) say(`${p}.pattern must be text or null`);
      if (!REGISTERS.includes(s.register ?? null)) say(`${p}.register "${s.register}" not one of ${REGISTERS.join(", ")}`);
      if (!Array.isArray(s.examples) || s.examples.length !== 2) { say(`${p}.examples must have exactly 2 items`); return; }
      s.examples.forEach((x, xi) => {
        if (!isText(x.en)) return say(`${p}.examples[${xi}].en missing`);
        if (!containsForm(x.en, forms)) say(`${p} example ${xi + 1} does not contain "${e.lemma}" or a form of it: "${x.en}"`);
        if (words(x.en) > 20) warn(`${p}.examples[${xi}] has ${words(x.en)} words (max 20)`);
        if (seenExamples.has(x.en)) say(`${p}.examples[${xi}] repeats another example`);
        seenExamples.add(x.en);
        if (!hasVietnamese(x.vi)) say(`${p}.examples[${xi}].vi missing or not Vietnamese`);
      });
    });

    const colls = e.collocations ?? [];
    if (!Array.isArray(colls) || colls.length < 2 || colls.length > 6) say(`collocations must have 2-6 items`);
    else {
      if (new Set(colls).size !== colls.length) say(`collocations has duplicates`);
      for (const c of colls) if (!containsForm(c, forms)) say(`collocation "${c}" does not contain "${e.lemma}" or a form of it`);
    }
    if (!Array.isArray(e.family) || !e.family.every((f) => isText(f.word) && isText(f.pos))) say(`family must be [{ word, pos }]`);
    if (!Array.isArray(e.synonyms) || e.synonyms.length > 3 || !e.synonyms.every((s) => isText(s.word) && hasVietnamese(s.note_vi))) say(`synonyms must be 0-3 { word, note_vi }`);
    if (!Array.isArray(e.antonyms) || e.antonyms.length > 3 || !e.antonyms.every(isText)) say(`antonyms must be 0-3 words`);
    const mistakes = e.mistakes_vi;
    if (!Array.isArray(mistakes) || mistakes.length < 1 || mistakes.length > 2) say(`mistakes_vi must have 1-2 items`);
    else mistakes.forEach((m, mi) => {
      if (!isText(m.wrong) || !isText(m.right)) say(`mistakes_vi[${mi}] needs wrong + right`);
      else if (m.wrong.trim() === m.right.trim()) say(`mistakes_vi[${mi}] wrong = right`);
      if (!hasVietnamese(m.note_vi)) say(`mistakes_vi[${mi}].note_vi missing or not Vietnamese`);
    });
    if (!hasVietnamese(e.ielts_tip)) say(`ielts_tip missing or not Vietnamese`);
  }

  // ---- Groups ----
  const groupOfWord = new Map();
  const slugs = new Map();
  for (const item of groups) {
    const say = (msg) => report(item) && errors.push(`${at(item, item.value?.slug ?? "?")}: ${msg}`);
    const warn = (msg) => report(item) && warnings.push(`${at(item, item.value?.slug ?? "?")}: ${msg}`);
    if (item.error) { say(`invalid JSON (${item.error})`); continue; }
    const g = item.value;
    if (slugs.has(g.slug)) say(`duplicate slug (first at ${slugs.get(g.slug)})`);
    slugs.set(g.slug, at(item, ""));
    if (!/^(a1|a2|b1|b2|c1|c2)-[a-z]+-[a-z0-9-]+$/.test(g.slug ?? "") || !g.slug.startsWith(`${(g.cefr ?? "").toLowerCase()}-${g.topic}-`)) say(`slug must be <cefr>-<topic>-<kebab>`);
    if (!isText(g.title_en)) say(`title_en missing`);
    if (!hasVietnamese(g.title_vi)) say(`title_vi missing or not Vietnamese`);
    if (!CEFR_ORDER.includes(g.cefr)) say(`cefr "${g.cefr}" invalid`);
    if (!TOPICS.includes(g.topic)) say(`topic "${g.topic}" not one of ${TOPICS.join(", ")}`);
    const list = Array.isArray(g.words) ? g.words : [];
    if (list.length < 6 || list.length > 8) say(`words must have 6-8 items (has ${list.length})`);
    if (new Set(list).size !== list.length) say(`words has duplicates`);
    const lemmas = new Map();
    for (const key of list) {
      const [lemma, pos] = key.split(":");
      if (!pos) { say(`word "${key}" must be lemma:pos`); continue; }
      if (lemmas.has(lemma)) say(`lemma ${lemma} appears twice (marks would be ambiguous)`);
      lemmas.set(lemma, { key, pos });
      const row = table.get(key);
      if (!row) say(`${key} is not in the words table`);
      else if (CEFR_ORDER.indexOf(row.cefr) > CEFR_ORDER.indexOf(g.cefr)) warn(`${key} is ${row.cefr}, above the group level ${g.cefr}`);
      if (!entryByKey.has(key)) say(`${key} has no entry`);
      if (groupOfWord.has(key)) say(`${key} is already in group ${groupOfWord.get(key)}`);
      else groupOfWord.set(key, g.slug);
    }

    if (!isText(g.passage_en)) say(`passage_en missing`);
    else {
      const n = countWords(stripMarks(g.passage_en));
      if (n < 80 || n > 120) say(`passage_en has ${n} words (80-120)`);
      if (/\[\[|\]\]/.test(g.passage_en.replace(/\[\[[^\]|]+(?:\|[^\]]+)?\]\]/g, ""))) say(`passage_en has a broken [[mark]]`);
      const marked = new Set();
      for (const { surface, lemma } of parseMarks(g.passage_en)) {
        const w = lemmas.get(lemma);
        if (!w) { say(`mark [[${surface}|${lemma}]]: ${lemma} is not a group word`); continue; }
        const extra = entryByKey.get(w.key)?.entry.forms ?? [];
        if (!wordForms(lemma, w.pos, extra).has(surface.toLowerCase())) say(`mark "${surface}" is not a form of ${lemma}`);
        marked.add(w.key);
      }
      for (const key of list) if (lemmas.get(key.split(":")[0])?.key === key && !marked.has(key)) say(`${key} is not marked in passage_en`);
    }
    if (!hasVietnamese(g.passage_vi)) say(`passage_vi missing or not Vietnamese`);
    else if (/\[\[/.test(g.passage_vi)) say(`passage_vi must not have [[marks]]`);
    if (g.contrast !== null && g.contrast !== undefined) {
      if (!Array.isArray(g.contrast) || g.contrast.length < 2 || g.contrast.length > 4) say(`contrast must be null or 2-4 rows`);
      else g.contrast.forEach((c, ci) => {
        if (!lemmas.has(c.word)) say(`contrast[${ci}].word "${c.word}" is not a group lemma`);
        if (!hasVietnamese(c.note_vi)) say(`contrast[${ci}].note_vi missing or not Vietnamese`);
        if (!isText(c.example_en)) say(`contrast[${ci}].example_en missing`);
        else if (lemmas.has(c.word) && !containsForm(c.example_en, wordForms(c.word, lemmas.get(c.word).pos, entryByKey.get(lemmas.get(c.word).key)?.entry.forms ?? [])))
          say(`contrast[${ci}].example_en does not contain ${c.word}`);
      });
    }
  }
  return { errors, warnings };
}

/** Loads every batch file; `batches` limits which files are reported on. */
export function loadAll(batches = []) {
  const entries = jsonlFiles(entriesDir).flatMap(readJsonl);
  const groups = jsonlFiles(groupsDir).flatMap(readJsonl);
  const only = batches.length
    ? new Set(batches.flatMap((b) => [path.join(entriesDir, `${b}.jsonl`), path.join(groupsDir, `${b}.jsonl`)]))
    : undefined;
  return { entries, groups, words: loadWordsTable(), only };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const input = loadAll(process.argv.slice(2));
  const { errors, warnings } = validate(input);
  const count = (list) => (input.only ? list.filter((x) => input.only.has(x.file)) : list).length;
  for (const w of warnings) console.log(`warn  ${w}`);
  for (const e of errors) console.log(`ERROR ${e}`);
  console.log(`${count(input.entries)} entries, ${count(input.groups)} groups: ${errors.length} errors, ${warnings.length} warnings`);
  process.exit(errors.length ? 1 : 0);
}
