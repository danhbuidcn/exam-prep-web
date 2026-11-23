// Checks word-group batches (entries/*.jsonl + groups/*.jsonl) before they are merged or seeded.
// Usage: node content/scripts/word-groups/validate.mjs [batch ...]   (no batch = all; duplicates are always checked across all files)
// Exit code 1 when there is any error. Format: content/seed/vocab/word-groups-format.md
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CEFR_ORDER, REGISTERS, TOPICS, containsForm, countWords, entriesDir, groupsDir, hasVietnamese, ipaStyleProblems, isIpa, jsonlFiles,
  loadWordsTable, parseMarks, readJsonl, rootsDir, stripMarks, wordForms,
} from "./lib.mjs";

export const GROUP_TYPES = ["root", "topic", "family", "collocation", "synonym"];
export const EXERCISES = ["fill", "coll", "form", "listen", "recall", "write"];

const isText = (v) => typeof v === "string" && v.trim().length > 0;
const words = (s) => s.trim().split(/\s+/).length;

/**
 * @param {{ entries: {file,line,value?,error?}[], groups: {file,line,value?,error?}[], roots?: {file,line,value?,error?}[], words: Map<string, {cefr}>, only?: Set<string> }} input
 *   `only` = files to report on (others are loaded for cross-file checks only).
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function validate({ entries, groups, roots = [], words: table, only }) {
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
    checkEntryV2(e, say, warn);
  }

  // ---- Roots ----
  const rootById = new Map();
  const groupSlugs = new Set(groups.map((g) => g.value?.slug).filter(Boolean));
  for (const item of roots) {
    const say = (msg) => report(item) && errors.push(`${at(item, item.value?.id ?? "?")}: ${msg}`);
    const warn = (msg) => report(item) && warnings.push(`${at(item, item.value?.id ?? "?")}: ${msg}`);
    if (item.error) { say(`invalid JSON (${item.error})`); continue; }
    const r = item.value;
    if (!/^[a-z]+$/.test(r.id ?? "")) say(`id must be lower-case letters`);
    if (rootById.has(r.id)) say(`duplicate root id`);
    rootById.set(r.id, r);
    // kind "prefix" (un-) and "suffix" (-ness) rows are reference tables without groups; a root (default) looks like -pend-.
    const formRe = r.kind === "prefix" ? /^[a-z]+-$/ : r.kind === "suffix" ? /^-[a-z]+$/ : /^-[a-z]+-$/;
    if (r.kind !== undefined && !["root", "prefix", "suffix"].includes(r.kind)) say(`kind must be root, prefix or suffix`);
    if (!formRe.test(r.form ?? "")) say(`form must look like ${r.kind === "prefix" ? "un-" : r.kind === "suffix" ? "-ness" : "-pend-"}`);
    if (typeof r.alt !== "string" || (r.alt !== "" && !/^-[a-z]+-$/.test(r.alt))) say(`alt must be "" or look like -pens-`);
    if (!Array.isArray(r.forms) || r.forms.length < 1 || !r.forms.every((f) => /^[a-z]+$/.test(f))) say(`forms must be a list of lower-case spellings`);
    else if ((r.kind !== "prefix" && r.kind !== "suffix" && !r.forms.includes(r.form.replace(/-/g, ""))) || (r.alt && !r.forms.includes(r.alt.replace(/-/g, "")))) say(`forms must include the spellings of form and alt`);
    if (!hasVietnamese(r.meaning_vi) || !isText(r.meaning_vi)) say(`meaning_vi missing or not Vietnamese`);
    if (!CEFR_ORDER.includes(r.cefr)) say(`cefr "${r.cefr}" invalid`);
    if (!isText(r.origin_note_vi) || !hasVietnamese(r.origin_note_vi)) say(`origin_note_vi missing or not Vietnamese`);
    if (!Array.isArray(r.table) || r.table.length < 6) say(`table must list at least 6 lemma:pos`);
    else {
      if (new Set(r.table).size !== r.table.length) say(`table has duplicates`);
      for (const key of r.table) if (!table.has(key)) say(`table: ${key} is not in the words table`);
    }
    if (!Array.isArray(r.affixes) || !r.affixes.every((a) => isText(a.text) && hasVietnamese(a.gloss_vi) && isText(a.gloss_vi))) say(`affixes must be [{ text, gloss_vi }]`);
    if (!Array.isArray(r.groups)) say(`groups must be a list of slugs`);
    else for (const slug of r.groups) if (!groupSlugs.has(slug)) warn(`group ${slug} does not exist (yet)`);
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
    const v2 = g.type !== undefined;
    if (v2 && !GROUP_TYPES.includes(g.type)) say(`type "${g.type}" not one of ${GROUP_TYPES.join(", ")}`);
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
        const forms = wordForms(lemma, w.pos, extra);
        const phraseOk = g.type === "collocation" && containsForm(surface, forms);
        if (!forms.has(surface.toLowerCase()) && !phraseOk) say(`mark "${surface}" is not a form of ${lemma}`);
        marked.add(w.key);
      }
      for (const key of list) if (lemmas.get(key.split(":")[0])?.key === key && !marked.has(key)) say(`${key} is not marked in passage_en`);
    }
    if (!hasVietnamese(g.passage_vi)) say(`passage_vi missing or not Vietnamese`);
    else if (/\[\[/.test(g.passage_vi)) say(`passage_vi must not have [[marks]]`);
    if (g.contrast !== null && g.contrast !== undefined) {
      if (Array.isArray(g.contrast)) {
        if (v2) say(`contrast must be null or { title_vi, rows } in a v2 group`);
        if (g.contrast.length < 2 || g.contrast.length > 4) say(`contrast must be null or 2-4 rows`);
        else g.contrast.forEach((c, ci) => {
          if (!lemmas.has(c.word)) say(`contrast[${ci}].word "${c.word}" is not a group lemma`);
          if (!hasVietnamese(c.note_vi)) say(`contrast[${ci}].note_vi missing or not Vietnamese`);
          if (!isText(c.example_en)) say(`contrast[${ci}].example_en missing`);
          else if (lemmas.has(c.word) && !containsForm(c.example_en, wordForms(c.word, lemmas.get(c.word).pos, entryByKey.get(lemmas.get(c.word).key)?.entry.forms ?? [])))
            say(`contrast[${ci}].example_en does not contain ${c.word}`);
        });
      } else if (!isText(g.contrast.title_vi) || !hasVietnamese(g.contrast.title_vi)) say(`contrast.title_vi missing or not Vietnamese`);
      else if (!Array.isArray(g.contrast.rows) || g.contrast.rows.length < 2 || g.contrast.rows.length > 4) say(`contrast.rows must have 2-4 items`);
      else g.contrast.rows.forEach((c, ci) => {
        if (!isText(c.label)) say(`contrast.rows[${ci}].label missing`);
        if (!isText(c.note_vi) || !hasVietnamese(c.note_vi)) say(`contrast.rows[${ci}].note_vi missing or not Vietnamese`);
        if (!isText(c.example_en)) say(`contrast.rows[${ci}].example_en missing`);
      });
    }
    if (v2) checkGroupV2(g, { lemmas, entryByKey, rootById, say, warn });
  }
  return { errors, warnings };
}

// ---- v2 checks ----
const viText = (v) => isText(v) && hasVietnamese(v);

/** v2 entry fields (all optional): parts, why_vi, memo_vi, core, idea_vi, scene_vi, take_vi. */
function checkEntryV2(e, say, warn) {
  if (e.parts !== undefined) {
    if (!Array.isArray(e.parts) || e.parts.length < 1 || e.parts.length > 4) say(`parts must have 1-4 items`);
    else {
      e.parts.forEach((p, i) => {
        if (!/^[a-z]+$/.test(p?.text ?? "")) say(`parts[${i}].text must be lower-case letters`);
        if (!["root", "affix"].includes(p?.kind)) say(`parts[${i}].kind must be root or affix`);
        if (!viText(p?.gloss_vi)) say(`parts[${i}].gloss_vi missing or not Vietnamese`);
      });
      const joined = e.parts.map((p) => p?.text ?? "").join("");
      const letters = (e.lemma ?? "").toLowerCase().replace(/[^a-z]/g, "");
      if (joined !== letters && !(letters.startsWith(joined) && letters.slice(joined.length) === "e")) say(`parts joined ("${joined}") do not spell the lemma`);
      if (!e.parts.some((p) => p?.kind === "root")) warn(`parts has no root part`);
      if (!viText(e.why_vi)) say(`why_vi is required with parts (Vietnamese)`);
    }
  }
  if (e.why_vi !== undefined && !viText(e.why_vi)) say(`why_vi missing or not Vietnamese`);
  if (e.memo_vi !== undefined && !viText(e.memo_vi)) say(`memo_vi must be non-empty Vietnamese`);
  if (e.core !== undefined && typeof e.core !== "boolean") say(`core must be true or false`);
  for (const f of ["idea_vi", "scene_vi", "take_vi"]) if (e[f] !== undefined && !viText(e[f])) say(`${f} missing or not Vietnamese`);
}

/** v2 group fields: hook_vi, link_vi, root/part, minutes, diagram, exercises, contrast already checked by the caller. */
function checkGroupV2(g, { lemmas, entryByKey, rootById, say, warn }) {
  const entryOf = (lemma) => entryByKey.get(lemmas.get(lemma)?.key)?.entry;
  const formsOf = (lemma) => wordForms(lemma, lemmas.get(lemma).pos, entryOf(lemma)?.forms ?? []);
  const allForms = new Set([...lemmas.keys()].flatMap((l) => [...formsOf(l)]));
  const hasGroupForm = (text) => containsForm(text, allForms);
  const lemmaList = [...lemmas.keys()];

  if (!viText(g.hook_vi)) say(`hook_vi missing or not Vietnamese`);
  else {
    if (!/\?\s*$/.test(g.hook_vi.trim())) say(`hook_vi must be a question ending with ?`);
    if (!hasGroupForm(g.hook_vi)) warn(`hook_vi names no group word`);
  }
  if (!viText(g.link_vi) || g.link_vi.trim().length < 20) say(`link_vi missing, too short or not Vietnamese`);
  if (g.minutes !== undefined && !(Number.isInteger(g.minutes) && g.minutes >= 3 && g.minutes <= 15)) say(`minutes must be an integer 3-15`);

  // root / part
  if (g.type === "root") {
    const root = rootById.get(g.root);
    if (!root) say(`root "${g.root}" is not in roots/*.jsonl`);
    if (!/^[1-9]\/[1-9]$/.test(g.part ?? "") || +g.part[0] > +g.part[2]) say(`part must look like "1/2"`);
    if (root) {
      for (const lemma of lemmaList) {
        const key = lemmas.get(lemma).key;
        if (!root.table?.includes(key)) say(`${key} is not in the table of root ${root.id}`);
        const parts = entryOf(lemma)?.parts;
        if (!parts) say(`${key} needs parts (root group)`);
        else if (!parts.some((p) => p.kind === "root" && root.forms.includes(p.text))) say(`${key}: no root part in ${root.forms.join("/")} (parts: ${parts.map((p) => p.text).join("+")})`);
      }
      if (!root.groups?.includes(g.slug)) warn(`root ${root.id} does not list this group in its groups`);
    }
  } else if (g.root !== undefined || g.part !== undefined) say(`root/part are only for type "root"`);

  // diagram
  const d = g.diagram;
  const lemmaIn = (w, label) => (lemmas.has(w) ? true : (say(`${label} "${w}" is not a group lemma`), false));
  if (g.type === "root") {
    if (d !== null && d !== undefined) say(`diagram must be null for a root group`);
  } else if (!d || typeof d !== "object") say(`diagram missing`);
  else if (g.type === "topic") {
    if (d.kind !== "buckets") say(`diagram.kind must be "buckets"`);
    else if (!Array.isArray(d.buckets) || d.buckets.length < 2 || d.buckets.length > 4) say(`diagram.buckets must have 2-4 items`);
    else {
      const seen = new Map();
      d.buckets.forEach((b, i) => {
        if (!viText(b?.label_vi)) say(`diagram.buckets[${i}].label_vi missing or not Vietnamese`);
        if (!Array.isArray(b?.words) || b.words.length < 1) return say(`diagram.buckets[${i}].words must be a non-empty list`);
        for (const w of b.words) if (lemmaIn(w, `diagram.buckets[${i}]`)) seen.set(w, (seen.get(w) ?? 0) + 1);
      });
      for (const l of lemmaList) if (seen.get(l) !== 1) say(`diagram.buckets: ${l} must appear exactly once (appears ${seen.get(l) ?? 0})`);
    }
  } else if (g.type === "family") {
    if (d.kind !== "family") say(`diagram.kind must be "family"`);
    else {
      lemmaIn(d.base, "diagram.base");
      if (!Array.isArray(d.forms) || d.forms.length < 2 || d.forms.length > 6) say(`diagram.forms must have 2-6 items`);
      else {
        const seen = new Set();
        d.forms.forEach((f, i) => {
          if (!isText(f?.suffix)) say(`diagram.forms[${i}].suffix missing`);
          if (!isText(f?.pos)) say(`diagram.forms[${i}].pos missing`);
          if (!viText(f?.gloss_vi)) say(`diagram.forms[${i}].gloss_vi missing or not Vietnamese`);
          if (lemmaIn(f?.word, `diagram.forms[${i}].word`)) {
            if (f.word === d.base) say(`diagram.forms[${i}].word is the base`);
            if (seen.has(f.word)) say(`diagram.forms[${i}].word repeated`);
            seen.add(f.word);
          }
        });
      }
    }
  } else if (g.type === "collocation") {
    if (d.kind !== "verbs") say(`diagram.kind must be "verbs"`);
    else if (!Array.isArray(d.rows) || d.rows.length < 2 || d.rows.length > 4) say(`diagram.rows must have 2-4 items`);
    else {
      const covered = new Set();
      d.rows.forEach((r, i) => {
        if (!isText(r?.verb)) say(`diagram.rows[${i}].verb missing`);
        if (!viText(r?.gist_vi)) say(`diagram.rows[${i}].gist_vi missing or not Vietnamese`);
        if (!Array.isArray(r?.phrases) || r.phrases.length < 1) return say(`diagram.rows[${i}].phrases must be a non-empty list`);
        for (const ph of r.phrases) {
          const hit = lemmaList.filter((l) => containsForm(ph, formsOf(l)));
          if (!hit.length) say(`diagram.rows[${i}] phrase "${ph}" contains no group word`);
          hit.forEach((l) => covered.add(l));
        }
      });
      for (const l of lemmaList) if (!covered.has(l)) warn(`diagram: no phrase uses ${l}`);
    }
  } else if (g.type === "synonym") {
    if (d.kind !== "scale") say(`diagram.kind must be "scale"`);
    else if (!Array.isArray(d.items)) say(`diagram.items must be a list`);
    else {
      const seen = new Map();
      d.items.forEach((it, i) => {
        if (!Number.isInteger(it?.level) || it.level < 1 || it.level > 5) say(`diagram.items[${i}].level must be an integer 1-5`);
        if (!viText(it?.gloss_vi)) say(`diagram.items[${i}].gloss_vi missing or not Vietnamese`);
        if (lemmaIn(it?.word, `diagram.items[${i}].word`)) seen.set(it.word, (seen.get(it.word) ?? 0) + 1);
      });
      for (const l of lemmaList) if (seen.get(l) !== 1) say(`diagram.items: ${l} must appear exactly once (appears ${seen.get(l) ?? 0})`);
    }
  }

  // exercises
  const ex = g.exercises;
  if (!ex || typeof ex !== "object" || Array.isArray(ex)) return say(`exercises missing`);
  for (const k of Object.keys(ex)) if (!EXERCISES.includes(k)) say(`exercises.${k} is not one of ${EXERCISES.join(", ")}`);
  for (const k of EXERCISES) if (!ex[k]) say(`exercises.${k} missing`);
  const choice = (name, x, { needBlank = false, correctMustHaveGroupForm = "none", needKind = false }) => {
    if (!x) return;
    const sayx = (m) => say(`exercises.${name}: ${m}`);
    if (!isText(x.q)) sayx(`q missing`);
    else if (needBlank && (x.q.match(/___/g) ?? []).length !== 1) sayx(`q must contain ___ exactly once`);
    if (needKind && !viText(x.kind_vi)) sayx(`kind_vi missing or not Vietnamese`);
    if (!Array.isArray(x.options) || x.options.length !== 3 || !x.options.every(isText)) return sayx(`options must be 3 non-empty strings`);
    const norm = x.options.map((o) => o.trim().toLowerCase());
    if (new Set(norm).size !== 3) sayx(`options must be distinct`);
    if (!Number.isInteger(x.answer) || x.answer < 0 || x.answer > 2) return sayx(`answer must be the index 0-2 of the correct option`);
    if (!viText(x.why_vi)) sayx(`why_vi missing or not Vietnamese`);
    const right = x.options[x.answer];
    // The correct option, or the sentence it completes, must show a group word (a verb that completes "___ a decision" counts).
    const completed = x.q.includes("___") ? x.q.replace("___", right) : right;
    if (correctMustHaveGroupForm !== "none" && !hasGroupForm(completed)) (correctMustHaveGroupForm === "error" ? sayx : (m) => warn(`exercises.${name}: ${m}`))(`correct option "${right}" has no group word`);
    if (needBlank && x.q.includes("___") && x.options.some((o, i) => i !== x.answer && o.trim().toLowerCase() === right.trim().toLowerCase())) sayx(`a wrong option equals the correct one`);
  };
  choice("fill", ex.fill, { needBlank: true, correctMustHaveGroupForm: "error" });
  choice("coll", ex.coll, { correctMustHaveGroupForm: "error" });
  choice("form", ex.form, { needKind: true, correctMustHaveGroupForm: ex.form?.q?.includes("___") ? "warn" : "none" });
  choice("recall", ex.recall, {});
  if (ex.listen) {
    const l = ex.listen;
    if (!isText(l.say) || !hasGroupForm(l.say)) say(`exercises.listen: say must be text containing a group word`);
    if (!viText(l.hint_vi)) say(`exercises.listen: hint_vi missing or not Vietnamese`);
    if (!isText(l.answer) || !hasGroupForm(l.answer)) say(`exercises.listen: answer must be a form of a group word`);
    else if (isText(l.say) && !l.say.toLowerCase().includes(l.answer.toLowerCase())) say(`exercises.listen: answer does not occur in say`);
  }
  if (ex.write && !viText(ex.write.prompt_vi)) say(`exercises.write: prompt_vi missing or not Vietnamese`);
}

/** Loads every batch file; `batches` limits which files are reported on. */
export function loadAll(batches = []) {
  const entries = jsonlFiles(entriesDir).flatMap(readJsonl);
  const groups = jsonlFiles(groupsDir).flatMap(readJsonl);
  const roots = jsonlFiles(rootsDir).flatMap(readJsonl);
  const only = batches.length
    ? new Set(batches.flatMap((b) => [path.join(entriesDir, `${b}.jsonl`), path.join(groupsDir, `${b}.jsonl`), path.join(rootsDir, `${b}.jsonl`)]))
    : undefined;
  return { entries, groups, roots, words: loadWordsTable(), only };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const input = loadAll(process.argv.slice(2));
  const { errors, warnings } = validate(input);
  const count = (list) => (input.only ? list.filter((x) => input.only.has(x.file)) : list).length;
  for (const w of warnings) console.log(`warn  ${w}`);
  for (const e of errors) console.log(`ERROR ${e}`);
  console.log(`${count(input.entries)} entries, ${count(input.groups)} groups, ${count(input.roots)} roots: ${errors.length} errors, ${warnings.length} warnings`);
  process.exit(errors.length ? 1 : 0);
}
