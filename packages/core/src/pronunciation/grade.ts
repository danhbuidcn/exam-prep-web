// F8: grading of the 13 exercise types, on the server. The browser gets items without their answers
// (`itemForLearner`), sends what the learner picked, and gets the full item back after the check.
// Item format: docs/specs/architecture/content.md#lộ-trình-phát-âm-f8 (rules in content/scripts/pronunciation-format.mjs).

export const PRON_ITEM_TYPES = ["count", "group", "silent", "hear-ipa", "ipa-word", "word-ipa", "pair", "sort", "context", "spell", "stress", "weak", "say"] as const;
export type PronItemType = (typeof PRON_ITEM_TYPES)[number];

/** One exercise item exactly as written in the unit file (answers included). */
export type PronItem = {
  type: PronItemType;
  why: string;
  say?: string;
  say_ipa?: string;
  word?: string;
  ipa?: string;
  prompt?: string;
  reveal?: string;
  /** Plain options, or [word, transcription] pairs for `pair`. */
  options?: (string | [string, string])[];
  answer?: string | number;
  typed?: boolean;
  accept?: string[];
  parts?: [string, string][];
  target?: number;
  silent?: number[];
  bins?: string[];
  words?: [string, string][];
  sentence?: [string, string, string];
  syllables?: string[];
  count?: boolean;
};

/** What the learner sends for one item. `say` items go through the recording endpoint (or `{ skip: true }`). */
export type PronAnswer = string | number | number[] | string[] | { skip: true };

/** An item as the learner sees it before answering: no answer, no transcription that gives it away. */
export type PronItemView = {
  type: PronItemType;
  word?: string;
  ipa?: string;
  prompt?: string;
  options?: (string | [string, string])[];
  typed?: boolean;
  /** group: the sound whose letters the learner taps. */
  sound?: string;
  bins?: string[];
  /** sort: the words to put into bins. */
  words?: string[];
  sentence?: [string, string, string];
  syllables?: string[];
  count?: boolean;
  /** weak with count: the phrase as text. */
  say?: string;
};

const LISTEN_TYPES: PronItemType[] = ["hear-ipa", "pair", "context", "spell", "weak", "say"];

/** True when the item's audio is part of the task (played before answering); otherwise it is only offered afterwards. */
export const audioBeforeAnswer = (type: PronItemType) => LISTEN_TYPES.includes(type);

/** The word without a "(noun)" style label: "record (danh từ)" → "record". */
export const plainWord = (word: string) => word.replace(/\s*\(.*\)\s*$/, "");

export function itemForLearner(item: PronItem): PronItemView {
  const base = { type: item.type };
  switch (item.type) {
    case "count":
      return { ...base, word: item.word, options: item.options };
    case "group":
      return { ...base, word: item.word, sound: item.parts?.[item.target ?? 0]?.[1] };
    case "silent":
      return { ...base, word: item.word };
    case "hear-ipa":
      return { ...base, prompt: item.prompt, options: item.options };
    case "ipa-word":
      return item.typed ? { ...base, ipa: item.ipa, typed: true } : { ...base, ipa: item.ipa, options: item.options };
    case "word-ipa":
      return { ...base, word: item.word, options: item.options };
    case "pair":
      return { ...base, options: item.options };
    case "sort":
      return { ...base, prompt: item.prompt, bins: item.bins, words: (item.words ?? []).map((w) => w[0]) };
    case "context":
      return { ...base, sentence: item.sentence, options: item.options };
    case "spell":
      return { ...base, sentence: item.sentence, options: item.options };
    case "stress":
      return { ...base, word: item.word, syllables: item.syllables };
    case "weak":
      return item.count ? { ...base, count: true, say: item.say, options: item.options } : { ...base, sentence: item.sentence, options: item.options };
    case "say":
      return { ...base, word: item.word, ipa: item.ipa };
  }
}

/** Lower case, no punctuation except the apostrophe, single spaces: "Think." → "think", "They're" → "they're". */
export function normalizeWords(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Letter positions (0-based) of part `target` in the word: through, parts th·r·ough, target 2 → [3, 4, 5, 6]. */
export function groupLetters(item: PronItem): number[] {
  const out: number[] = [];
  let offset = 0;
  (item.parts ?? []).forEach(([letters], i) => {
    for (let j = 0; j < letters.length; j++) if (i === item.target) out.push(offset + j);
    offset += letters.length;
  });
  return out;
}

const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((v) => b.includes(v)) && new Set(a).size === a.length;

/** True when `value` is the right answer. `say` items are graded from a transcript (`gradeSay`); a skip is always wrong. */
export function gradeItem(item: PronItem, value: PronAnswer): boolean {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) return false;
  switch (item.type) {
    case "group":
      return Array.isArray(value) && value.every((v) => typeof v === "number") && sameSet(value as number[], groupLetters(item));
    case "silent":
      return typeof value === "number" && (item.silent ?? []).includes(value);
    case "stress":
      return typeof value === "number" && value === item.answer;
    case "sort": {
      const words = item.words ?? [];
      return Array.isArray(value) && value.length === words.length && words.every(([, bin], i) => value[i] === bin);
    }
    case "ipa-word":
      if (item.typed) {
        if (typeof value !== "string") return false;
        const typed = normalizeWords(value);
        return [String(item.answer), ...(item.accept ?? [])].some((w) => normalizeWords(w) === typed);
      }
      return value === item.answer;
    case "say":
      return false;
    default:
      return typeof value === "string" && value === item.answer;
  }
}

/** Words the recording may contain to pass: the word without its label, plus `accept` (homophones). */
export function sayTargets(item: PronItem): string[] {
  return [plainWord(item.word ?? ""), ...(item.accept ?? [])].map(normalizeWords).filter(Boolean);
}

/** Whole-word check of a transcript like F3: passes when the target words appear in order ("Think." passes "think"). */
export function gradeSay(item: PronItem, transcript: string): boolean {
  const heard = ` ${normalizeWords(transcript)} `;
  return sayTargets(item).some((target) => heard.includes(` ${target} `));
}

/** A right answer for an item, in the shape the learner sends. Used by tests and fixtures. */
export function correctAnswer(item: PronItem): PronAnswer {
  switch (item.type) {
    case "group":
      return groupLetters(item);
    case "silent":
      return item.silent?.[0] ?? -1;
    case "sort":
      return (item.words ?? []).map(([, bin]) => bin);
    case "stress":
      return Number(item.answer);
    case "say":
      return { skip: true };
    default:
      return String(item.answer);
  }
}

/** A short label of the item for the mistake log and the result list: the word, the sentence or the transcription. */
export function itemLabel(item: PronItem): string {
  if (item.word) return plainWord(item.word);
  if (item.type === "ipa-word") return String(item.answer);
  if (item.reveal) return item.reveal.split(" /")[0];
  if (item.sentence) return item.sentence.join("").replace("___", String(item.answer ?? "___"));
  if (item.say) return item.say;
  if (item.prompt) return item.prompt;
  return item.ipa ?? item.type;
}

/** Percent of first answers right, over the counted items (a recording the server could not hear does not count). */
export function scorePercent(correct: number, counted: number): number {
  return counted ? Math.round((100 * correct) / counted) : 100;
}

export const PASS_PERCENT = 80;
