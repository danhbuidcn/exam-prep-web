// Q35: "Thi vượt chặng". Pure part: builds the question set from pools and grades the picks. No database, no clock.
import { shuffleOptions } from "../study/word-entry";

export const EXAM_QUESTIONS = 20;
export const EXAM_MINUTES = 10;
/** Share of right answers that passes the unit. */
export const EXAM_PASS_RATIO = 0.8;
export const examPassScore = (total: number) => Math.ceil(total * EXAM_PASS_RATIO - 1e-9);
const MAX_GRAMMAR = 8;
const OPTIONS = 4;

export type ExamQuestion = {
  id: string;
  kind: "vocab" | "grammar";
  /** Vocab: the English word (the screen words the question). Grammar: the exercise sentence. */
  prompt: string;
  options: string[];
  /** Index of the right option. */
  answer: number;
  /** Vietnamese note shown after answering (grammar only). */
  explanation: string | null;
};

export type VocabEntry = { id: string; lemma: string; meaning: string };
export type GrammarEntry = { id: string; prompt: string; options: string[]; answer: number; explanation: string | null };

/** Small seeded generator (mulberry32) so tests can fix the draw; the service seeds it from the clock. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function draw<T>(items: readonly T[], count: number, rand: () => number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/**
 * Up to 8 grammar questions, the rest word meanings (4 options: the meaning and 3 others from the same pool), shuffled.
 * Returns fewer than `EXAM_QUESTIONS` only when the pools are too small.
 */
export function buildExam(vocab: readonly VocabEntry[], grammar: readonly GrammarEntry[], rand: () => number): ExamQuestion[] {
  const usable = vocab.filter((w) => w.meaning.trim() && w.lemma.trim());
  const meanings = [...new Set(usable.map((w) => w.meaning.trim()))];
  const grammarPick = draw(grammar, Math.min(MAX_GRAMMAR, grammar.length), rand);
  const wordPick = meanings.length >= OPTIONS ? draw(usable, EXAM_QUESTIONS - grammarPick.length, rand) : [];
  const questions: ExamQuestion[] = [];
  for (const w of wordPick) {
    const right = w.meaning.trim();
    const others = draw(meanings.filter((m) => m !== right), OPTIONS - 1, rand);
    const shuffled = shuffleOptions([right, ...others], 0, Math.floor(rand() * 2 ** 31));
    questions.push({ id: `v:${w.id}`, kind: "vocab", prompt: w.lemma, options: shuffled.options, answer: shuffled.answer, explanation: null });
  }
  for (const g of grammarPick) questions.push({ id: `g:${g.id}`, kind: "grammar", prompt: g.prompt, options: g.options, answer: g.answer, explanation: g.explanation });
  return draw(questions, questions.length, rand);
}

export type ExamGrade = { score: number; total: number; percent: number; passed: boolean; passScore: number; wrong: { vocab: number; grammar: number } };

/** `picks[i]` = chosen option of question i (null or a bad index = no answer = wrong). */
export function gradeExam(questions: readonly Pick<ExamQuestion, "kind" | "answer">[], picks: readonly (number | null)[]): ExamGrade {
  const wrong = { vocab: 0, grammar: 0 };
  let score = 0;
  questions.forEach((q, i) => {
    if (picks[i] === q.answer) score++;
    else wrong[q.kind]++;
  });
  const total = questions.length;
  const passScore = examPassScore(total);
  return { score, total, percent: total ? Math.round((score / total) * 100) : 0, passed: total > 0 && score >= passScore, passScore, wrong };
}
