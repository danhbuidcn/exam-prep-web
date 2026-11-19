// Shared helpers for word groups + dictionary entries (F9). Format: content/seed/vocab/word-groups-format.md
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const seedDir = path.join(root, "content/seed/vocab");
export const entriesDir = path.join(seedDir, "entries");
export const groupsDir = path.join(seedDir, "groups");
export const rootsDir = path.join(seedDir, "roots");

export const TOPICS = ["family", "education", "work", "health", "environment", "technology", "travel", "food", "shopping", "sports", "home", "society", "general"];
export const CEFR_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const REGISTERS = [null, "formal", "informal", "academic", "spoken"];
export const ORIGINAL = { source: "original", license: "CC BY 4.0 (exam-prep, written by Claude)" };

/** Stable uuid from a name. Must stay identical to uid() in content/scripts/seed-s3.mjs. */
export function uid(name) {
  const h = createHash("sha1").update(`exam-prep:${name}`).digest("hex");
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
export const wordId = (lemma, pos) => uid(`word:${lemma}:${pos}`);
export const groupId = (slug) => uid(`word-group:ielts:${slug}`);
export const rootId = (slug) => uid(`word-root:ielts:${slug}`);

/** [{ file, line, value }] for each non-empty line; a JSON error becomes { error }. */
export function readJsonl(file) {
  return readFileSync(file, "utf8")
    .split("\n")
    .map((text, i) => ({ text, line: i + 1 }))
    .filter((l) => l.text.trim())
    .map(({ text, line }) => {
      try {
        return { file, line, value: JSON.parse(text) };
      } catch (e) {
        return { file, line, error: e.message };
      }
    });
}
export const jsonlFiles = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".jsonl")).sort().map((f) => path.join(dir, f)) : []);

/** Rows of the words table: a1-b1(.vi).jsonl + b2.jsonl (CEFR-J B2) + extra.jsonl (curated extras). Same files as seed-s3.mjs. */
export function loadWordRows() {
  const dir = path.join(root, "content/vocab");
  const base = existsSync(path.join(dir, "a1-b1.vi.jsonl")) ? "a1-b1.vi.jsonl" : "a1-b1.jsonl";
  return [base, "b2.jsonl", "extra.jsonl"]
    .filter((f) => existsSync(path.join(dir, f)))
    .flatMap((f) => readFileSync(path.join(dir, f), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)));
}

/** Words table as Map "lemma:pos" → row. */
export function loadWordsTable() {
  return new Map(loadWordRows().map((r) => [`${r.word}:${r.pos}`, r]));
}

// ---- Word forms ----
const VOWEL = /[aeiou]/;
const isCvc = (w) => w.length >= 3 && !VOWEL.test(w.at(-1)) && !"wxy".includes(w.at(-1)) && VOWEL.test(w.at(-2)) && !VOWEL.test(w.at(-3));

function plural(w) {
  if (/(s|x|z|ch|sh|o)$/.test(w)) return [`${w}es`, `${w}s`];
  if (/[^aeiou]y$/.test(w)) return [`${w.slice(0, -1)}ies`];
  if (/(f|fe)$/.test(w)) return [`${w}s`, w.replace(/fe?$/, "ves")];
  return [`${w}s`];
}
function past(w) {
  if (w.endsWith("e")) return [`${w}d`];
  if (/[^aeiou]y$/.test(w)) return [`${w.slice(0, -1)}ied`];
  return isCvc(w) || w.endsWith("l") ? [`${w}ed`, `${w}${w.at(-1)}ed`] : [`${w}ed`];
}
function ing(w) {
  if (w.endsWith("ie")) return [`${w.slice(0, -2)}ying`];
  if (/[^eoy]e$/.test(w)) return [`${w.slice(0, -1)}ing`];
  return isCvc(w) || w.endsWith("l") ? [`${w}ing`, `${w}${w.at(-1)}ing`] : [`${w}ing`];
}
function compare(w) {
  if (w.endsWith("e")) return [`${w}r`, `${w}st`];
  if (/[^aeiou]y$/.test(w)) return [`${w.slice(0, -1)}ier`, `${w.slice(0, -1)}iest`];
  return isCvc(w) ? [`${w}er`, `${w}est`, `${w}${w.at(-1)}er`, `${w}${w.at(-1)}est`] : [`${w}er`, `${w}est`];
}
const VERB_POS = new Set(["verb", "be-verb", "do-verb", "have-verb", "modal auxiliary"]);

/** Lower-case surface forms of a headword: regular inflections for its pos + irregular `extra` forms. */
export function wordForms(lemma, pos, extra = []) {
  const words = lemma.toLowerCase().split(" ");
  const forms = new Set([words.join(" "), ...extra.map((f) => f.toLowerCase())]);
  const swap = (index, list) => list.forEach((f) => forms.add(words.map((w, i) => (i === index ? f : w)).join(" ")));
  if (pos === "noun") swap(words.length - 1, plural(words.at(-1)));
  if (VERB_POS.has(pos)) {
    const w = words[0];
    swap(0, [...plural(w).filter((f) => !f.endsWith("ves")), ...past(w), ...ing(w)]);
  }
  if (pos === "adjective" && words.length === 1) swap(0, compare(words[0]));
  return forms;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** True when `text` contains one of `forms` as whole word(s), any case. */
export function containsForm(text, forms) {
  const lower = (text ?? "").toLowerCase().replace(/[’]/g, "'");
  return [...forms].some((f) => new RegExp(`(?<![a-z])${escapeRe(f).replace(/ /g, "[\\s-]+")}(?![a-z])`).test(lower));
}

// ---- Text checks ----
// IPA letters used for English (RP + GA) plus stress, length, syllable break, optional (r), tie bar and syllabic mark.
const IPA_CHARS = /^[abdefhijklmnoprstuvwxzɡgæɑɒɐɔəɚɛɜɝɪʊʌθðʃʒŋɹɾʔɫʍɬçχːˑˈˌ.()‿ ̩̃͡]+$/u;
/** "/…/" with only IPA characters and at least one vowel symbol. */
export function isIpa(value) {
  if (typeof value !== "string" || !/^\/[^/]+\/$/.test(value)) return false;
  const body = value.slice(1, -1);
  if (!IPA_CHARS.test(body) || !/[aeiouæɑɒɐɔəɚɛɜɝɪʊʌ]/.test(body)) return false;
  // Spelling left in by mistake: English IPA writes diphthongs with ɪ/ʊ (aɪ, eɪ, ɔɪ, aʊ, əʊ) and never doubles a letter.
  return !/ai|au|ei|eu|oi|ou|ee|oo|([bdfgɡhjklmnprstvwz])\1/.test(body);
}

/**
 * House style (learner's-dictionary notation, same for every batch) — returns problems, [] = fine.
 * Both: r not ɹ, e not ɛ, no tie bars / syllable dots / brackets / non-syllabic or syllabic marks.
 * UK (RP): no ɚ ɝ oʊ; non-rhotic (no r before a consonant or at the end). US: long vowels keep ː (iː uː ɑː ɔː ɝː), oʊ not əʊ, no ɒ ɜ.
 */
export function ipaStyleProblems(value, accent) {
  const problems = [];
  const body = (value ?? "").slice(1, -1);
  if (/[ɹɛɫ.\[\]()̯̩͡]/u.test(body)) problems.push("use house style: r, e, no tie bar, dots, brackets or diacritics");
  if (accent === "uk") {
    if (/ɚ|ɝ|oʊ/.test(body)) problems.push("US symbol in UK IPA (ɚ ɝ oʊ)");
    if (/r(?=$|[ ˈˌbdfɡghjklmnprstvwzθðʃʒŋ])/.test(body)) problems.push("RP is non-rhotic: no r before a consonant or at the end");
  }
  if (accent === "us" && /əʊ|ɒ|ɜ/.test(body)) problems.push("UK symbol in US IPA (əʊ ɒ ɜ)");
  // Long vowels: i/u only short before ə or as the final "happy" vowel; ɔ also in ɔɪ.
  if (/ɑ(?!ː)|ɔ(?![ːɪ])|i(?![ːə])|u(?![ːə])|ɝ(?!ː)|ɜ(?!ː)/.test(body.replace(/i(?=$| )/g, ""))) problems.push("long vowels need ː (iː uː ɑː ɔː ɜː/ɝː)");
  return problems;
}

/** Wiktionary IPA → house style where it is mechanical (the writer still checks every value). */
export function normalizeIpa(ipa) {
  if (!ipa) return null;
  return `/${ipa.trim().replace(/^[/[]|[/\]]$/g, "")
    .replace(/\(ə\)/g, "ə").replace(/\([^)]*\)/g, "")
    .replace(/[̯̩͡.]/gu, "").replace(/ɹ/g, "r").replace(/ɛ/g, "e").replace(/ɫ/g, "l")}/`;
}

const VI_DIACRITIC = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
/** Non-empty Vietnamese: texts of 4+ words must contain Vietnamese diacritics. */
export function hasVietnamese(text) {
  if (typeof text !== "string" || !text.trim()) return false;
  return text.trim().split(/\s+/).length < 4 || VI_DIACRITIC.test(text);
}

const MARK = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
/** Group-word marks in a passage: [[surface|lemma]] or [[lemma]]. */
export const parseMarks = (passage) => [...(passage ?? "").matchAll(MARK)].map((m) => ({ surface: m[1].trim(), lemma: (m[2] ?? m[1]).trim() }));
export const stripMarks = (passage) => (passage ?? "").replace(MARK, (_, surface) => surface);
export const countWords = (text) => (text.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) ?? []).length;
