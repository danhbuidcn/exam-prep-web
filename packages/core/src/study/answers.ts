// Answer checking for S3: typed word (F3), grammar sentence (F4), dictation (F7).

const TRAILING_PUNCTUATION = /[\s.!?,;:]+$/;

/** Lower case, curly quote → ', single spaces, no trailing punctuation. */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .replace(TRAILING_PUNCTUATION, "");
}

// Contractions → full form, so "don't" and "do not" compare equal.
const CONTRACTIONS: [RegExp, string][] = [
  [/\bwon't\b/g, "will not"],
  [/\bcan't\b/g, "cannot"],
  [/\bshan't\b/g, "shall not"],
  [/\b(\w+)n't\b/g, "$1 not"],
  [/\bi'm\b/g, "i am"],
  [/\b(\w+)'re\b/g, "$1 are"],
  [/\b(\w+)'ve\b/g, "$1 have"],
  [/\b(\w+)'ll\b/g, "$1 will"],
  [/\b(\w+)'d\b/g, "$1 would"],
  [/\b(he|she|it|that|there|what|who|where|here)'s\b/g, "$1 is"],
  [/\bcan not\b/g, "cannot"],
];

export function expandContractions(text: string): string {
  return CONTRACTIONS.reduce((s, [pattern, full]) => s.replace(pattern, full), text);
}

const grammarForm = (text: string) => expandContractions(normalizeText(text));

/** Levenshtein distance, stops early once above `max`. */
function editDistance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

export type GrammarVerdict = "correct" | "typo" | "wrong";

/**
 * F4 typed answer: equal after normalising → correct; exactly one word off by ≤ 1 character → typo
 * (learner may fix and retry once); otherwise wrong (the caller may still ask AI).
 */
export function gradeGrammarAnswer(given: string, accepted: string[]): GrammarVerdict {
  const answer = grammarForm(given);
  if (!answer) return "wrong";
  const forms = accepted.map(grammarForm);
  if (forms.includes(answer)) return "correct";
  const words = answer.split(" ");
  for (const form of forms) {
    const target = form.split(" ");
    if (target.length !== words.length) continue;
    const diffs = target.map((w, i) => (w === words[i] ? 0 : editDistance(w, words[i], 1))).filter((d) => d > 0);
    if (diffs.length === 1 && diffs[0] <= 1) return "typo";
  }
  return "wrong";
}

/** F3 "Gõ từ": case-insensitive, any listed variant counts. */
export function checkTypedWord(given: string, word: string, variants: string[] = []): boolean {
  const answer = normalizeText(given);
  return [word, ...variants].some((w) => normalizeText(w) === answer);
}

// ---- Dictation ----

const SMALL = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function numberWord(n: number): string | null {
  if (n < 20) return SMALL[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${SMALL[n % 10]}` : "");
  if (n === 100) return "one-hundred";
  return null;
}

/** One dictation token: lower case, no punctuation, digits → words ("10" = "ten"). */
export function dictationToken(word: string): string {
  const t = word.toLowerCase().replace(/[‘’]/g, "'").replace(/[^\p{L}\p{N}'-]/gu, "").replace(/^'+|'+$/g, "");
  if (/^\d+$/.test(t)) return numberWord(Number(t)) ?? t;
  return t.replace(/\s+/g, "-");
}

/** Words of a sentence as shown in the full-sentence mode (punctuation stays in the text, not in the boxes). */
export function dictationWords(sentence: string): string[] {
  return sentence.split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}']+$/gu, "")).filter(Boolean);
}

export type DictationPiece = {
  /** Punctuation before the word (or the whole token when it has no letters). */
  lead: string;
  trail: string;
  /** Index into `dictationWords`, -1 for a token with no letters. */
  word: number;
  /** Letters of the word, so the box can fit it; 0 when `word` is -1. */
  length: number;
  /** The word itself, only when it is not a box the learner must fill. */
  shown: string | null;
};

/**
 * The sentence as the screen draws it, without giving away the words to type:
 * `hidden` word indexes become boxes (only their length is sent). Same word rule as `dictationWords`.
 */
export function dictationPieces(sentence: string, hidden: (word: number) => boolean): DictationPiece[] {
  let word = 0;
  return sentence.split(/\s+/).filter(Boolean).map((token) => {
    const bare = token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}']+$/gu, "");
    if (!bare) return { lead: token, trail: "", word: -1, length: 0, shown: null };
    const start = token.indexOf(bare);
    const index = word++;
    return { lead: token.slice(0, start), trail: token.slice(start + bare.length), word: index, length: bare.length, shown: hidden(index) ? null : bare };
  });
}

/** Compare position by position. `variants` = extra accepted spellings per expected word. */
export function gradeDictation(given: string[], expected: string[], variants: Record<string, string[]> = {}): boolean[] {
  return expected.map((word, i) => {
    const answer = dictationToken(given[i] ?? "");
    if (!answer) return false;
    return [word, ...(variants[word] ?? [])].some((w) => dictationToken(w) === answer);
  });
}

/** XP for one dictation sentence: round(10 × correct ratio × max(0, 1 − 0.15 × hints)). */
export function dictationXp(correct: number, total: number, hints: number): number {
  if (total === 0) return 0;
  return Math.round(10 * (correct / total) * Math.max(0, 1 - 0.15 * hints));
}
