export const PRON_ITEM_TYPES = [
  "count",
  "group",
  "silent",
  "hear-ipa",
  "ipa-word",
  "word-ipa",
  "pair",
  "sort",
  "context",
  "spell",
  "stress",
  "weak",
  "say",
] as const;
export type PronItemType = (typeof PRON_ITEM_TYPES)[number];

export type PronItem = {
  type: PronItemType;
  why: string;
  say?: string;
  say_ipa?: string;
  word?: string;
  ipa?: string;
  prompt?: string;
  reveal?: string;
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

export type PronAnswer = string | number | number[] | string[] | { skip: true };

export type PronItemView = {
  type: PronItemType;
  word?: string;
  ipa?: string;
  prompt?: string;
  options?: (string | [string, string])[];
  typed?: boolean;
  sound?: string;
  bins?: string[];
  words?: string[];
  sentence?: [string, string, string];
  syllables?: string[];
  count?: boolean;
  say?: string;
};

const LISTEN_TYPES: PronItemType[] = ["hear-ipa", "pair", "context", "spell", "weak", "say"];

export const audioBeforeAnswer = (type: PronItemType) => LISTEN_TYPES.includes(type);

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
      return item.count
        ? { ...base, count: true, say: item.say, options: item.options }
        : { ...base, sentence: item.sentence, options: item.options };
    case "say":
      return { ...base, word: item.word, ipa: item.ipa };
  }
}

export function normalizeWords(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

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

export function sayTargets(item: PronItem): string[] {
  return [plainWord(item.word ?? ""), ...(item.accept ?? [])].map(normalizeWords).filter(Boolean);
}

export function gradeSay(item: PronItem, transcript: string): boolean {
  const heard = ` ${normalizeWords(transcript)} `;
  return sayTargets(item).some((target) => heard.includes(` ${target} `));
}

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

export function itemLabel(item: PronItem): string {
  if (item.word) return plainWord(item.word);
  if (item.type === "ipa-word") return String(item.answer);
  if (item.reveal) return item.reveal.split(" /")[0];
  if (item.sentence) return item.sentence.join("").replace("___", String(item.answer ?? "___"));
  if (item.say) return item.say;
  if (item.prompt) return item.prompt;
  return item.ipa ?? item.type;
}

export function scorePercent(correct: number, counted: number): number {
  return counted ? Math.round((100 * correct) / counted) : 100;
}

export const PASS_PERCENT = 80;
