const TRAILING_PUNCTUATION = /[\s.!?,;:]+$/;

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .replace(TRAILING_PUNCTUATION, "");
}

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

export function checkTypedWord(given: string, word: string, variants: string[] = []): boolean {
  const answer = normalizeText(given);
  return [word, ...variants].some((w) => normalizeText(w) === answer);
}

const SMALL = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function numberWord(n: number): string | null {
  if (n < 20) return SMALL[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${SMALL[n % 10]}` : "");
  if (n === 100) return "one-hundred";
  return null;
}

export function dictationToken(word: string): string {
  const t = word
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^\p{L}\p{N}'-]/gu, "")
    .replace(/^'+|'+$/g, "");
  if (/^\d+$/.test(t)) return numberWord(Number(t)) ?? t;
  return t.replace(/\s+/g, "-");
}

export function dictationWords(sentence: string): string[] {
  return sentence
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}']+$/gu, ""))
    .filter(Boolean);
}

export type DictationPiece = {
  lead: string;
  trail: string;
  word: number;
  length: number;
  shown: string | null;
};

export function dictationPieces(sentence: string, hidden: (word: number) => boolean): DictationPiece[] {
  let word = 0;
  return sentence
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      const bare = token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}']+$/gu, "");
      if (!bare) return { lead: token, trail: "", word: -1, length: 0, shown: null };
      const start = token.indexOf(bare);
      const index = word++;
      return {
        lead: token.slice(0, start),
        trail: token.slice(start + bare.length),
        word: index,
        length: bare.length,
        shown: hidden(index) ? null : bare,
      };
    });
}

export function gradeDictation(given: string[], expected: string[], variants: Record<string, string[]> = {}): boolean[] {
  return expected.map((word, i) => {
    const answer = dictationToken(given[i] ?? "");
    if (!answer) return false;
    return [word, ...(variants[word] ?? [])].some((w) => dictationToken(w) === answer);
  });
}

export function dictationXp(correct: number, total: number, hints: number): number {
  if (total === 0) return 0;
  return Math.round(10 * (correct / total) * Math.max(0, 1 - 0.15 * hints));
}
