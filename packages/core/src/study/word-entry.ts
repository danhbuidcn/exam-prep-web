// F9: dictionary-style entries (words.entry) and the pure helpers around them (word forms, passage marks, shuffled options).
// Format: content/seed/vocab/word-groups-format.md

export type GroupType = "root" | "topic" | "family" | "collocation" | "synonym";
export const GROUP_TYPES: GroupType[] = ["root", "topic", "family", "collocation", "synonym"];

export interface EntrySense {
  definition_en: string;
  meaning_vi: string;
  pattern: string | null;
  register: string | null;
  examples: { en: string; vi: string }[];
}

export interface EntryPart {
  text: string;
  kind: "root" | "affix";
  gloss_vi: string;
}

/** `words.entry` as written by the content workers (v2 fields optional). */
export interface WordEntry {
  ipa_uk?: string;
  ipa_us?: string;
  forms?: string[];
  senses: EntrySense[];
  collocations?: string[];
  family?: { word: string; pos: string }[];
  synonyms?: { word: string; note_vi: string }[];
  antonyms?: string[];
  mistakes_vi?: { wrong: string; right: string; note_vi: string }[];
  ielts_tip?: string;
  parts?: EntryPart[];
  why_vi?: string;
  memo_vi?: string;
  core?: boolean;
  idea_vi?: string;
  scene_vi?: string;
  take_vi?: string;
}

// ---- Surface forms (same rules as content/scripts/word-groups/lib.mjs wordForms) ----
const VOWEL = /[aeiou]/;
const isCvc = (w: string) => w.length >= 3 && !VOWEL.test(w.at(-1)!) && !"wxy".includes(w.at(-1)!) && VOWEL.test(w.at(-2)!) && !VOWEL.test(w.at(-3)!);
const plural = (w: string) =>
  /(s|x|z|ch|sh|o)$/.test(w) ? [`${w}es`, `${w}s`] : /[^aeiou]y$/.test(w) ? [`${w.slice(0, -1)}ies`] : /(f|fe)$/.test(w) ? [`${w}s`, w.replace(/fe?$/, "ves")] : [`${w}s`];
const past = (w: string) =>
  w.endsWith("e") ? [`${w}d`] : /[^aeiou]y$/.test(w) ? [`${w.slice(0, -1)}ied`] : isCvc(w) || w.endsWith("l") ? [`${w}ed`, `${w}${w.at(-1)}ed`] : [`${w}ed`];
const ing = (w: string) =>
  w.endsWith("ie") ? [`${w.slice(0, -2)}ying`] : /[^eoy]e$/.test(w) ? [`${w.slice(0, -1)}ing`] : isCvc(w) || w.endsWith("l") ? [`${w}ing`, `${w}${w.at(-1)}ing`] : [`${w}ing`];
const compare = (w: string) =>
  w.endsWith("e") ? [`${w}r`, `${w}st`] : /[^aeiou]y$/.test(w) ? [`${w.slice(0, -1)}ier`, `${w.slice(0, -1)}iest`] : isCvc(w) ? [`${w}er`, `${w}est`, `${w}${w.at(-1)}er`, `${w}${w.at(-1)}est`] : [`${w}er`, `${w}est`];
const VERB_POS = new Set(["verb", "be-verb", "do-verb", "have-verb", "modal auxiliary"]);

/** Lower-case surface forms of a headword: regular inflections for its pos plus irregular `extra` forms. */
export function wordForms(lemma: string, pos: string, extra: string[] = []): string[] {
  const words = lemma.toLowerCase().split(" ");
  const forms = new Set([words.join(" "), ...extra.map((f) => f.toLowerCase())]);
  const swap = (index: number, list: string[]) => list.forEach((f) => forms.add(words.map((w, i) => (i === index ? f : w)).join(" ")));
  if (pos === "noun") swap(words.length - 1, plural(words.at(-1)!));
  if (VERB_POS.has(pos)) {
    const w = words[0];
    swap(0, [...plural(w).filter((f) => !f.endsWith("ves")), ...past(w), ...ing(w)]);
  }
  if (pos === "adjective" && words.length === 1) swap(0, compare(words[0]));
  return [...forms];
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The first of `forms` that occurs in `text` as whole word(s), any case; the matched text keeps its original spelling. */
export function findForm(text: string, forms: string[]): { index: number; text: string } | null {
  const sorted = [...forms].sort((a, b) => b.length - a.length);
  for (const f of sorted) {
    const m = new RegExp(`(?<![A-Za-z])${escapeRe(f).replace(/ /g, "[\\s-]+")}(?![A-Za-z])`, "i").exec(text.replace(/[’]/g, "'"));
    if (m) return { index: m.index, text: m[0] };
  }
  return null;
}

// ---- Passage marks: [[surface|lemma]] or [[lemma]] ----
export type PassageSegment = { text: string; lemma?: string };

/** Splits a passage with `[[surface|lemma]]` marks into plain and marked segments (marked ones carry the lemma). */
export function parsePassage(text: string): PassageSegment[] {
  const out: PassageSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(/\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]/g)) {
    if (m.index! > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[1], lemma: m[2] ?? m[1] });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

// ---- Options ----
/** Small deterministic generator, so the same group always shows the same order. */
export function seeded(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const hashOf = (text: string): number => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** Shuffles options and returns where the right one went. */
export function shuffleOptions(options: string[], answer: number, seed: number): { options: string[]; answer: number } {
  const rand = seeded(seed);
  const order = options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { options: order.map((i) => options[i]), answer: order.indexOf(answer) };
}

/** Meaning shown for a word: first sense. */
export function firstSense(entry: WordEntry | null | undefined): EntrySense | null {
  return entry?.senses?.[0] ?? null;
}

/** An example sentence that contains the word (or a form of it): used for context cards. */
export function contextSentence(entry: WordEntry | null | undefined, forms: string[], pick = 0): { en: string; vi: string } | null {
  const all = (entry?.senses ?? []).flatMap((s) => s.examples ?? []).filter((e) => findForm(e.en, forms));
  return all.length ? all[pick % all.length] : null;
}

/** Blanks the word (or the form that occurs) in a sentence. */
export function blankWord(sentence: string, forms: string[]): string | null {
  const hit = findForm(sentence, forms);
  return hit ? `${sentence.slice(0, hit.index)}_____${sentence.slice(hit.index + hit.text.length)}` : null;
}
