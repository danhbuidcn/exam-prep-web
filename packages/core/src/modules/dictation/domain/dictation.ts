import { dictationWords } from "../../study";

export type DictationMode = "full" | "blanks";
export type Sentence = { text: string; blanks: number[]; variants: Record<string, string[]>; vi: string; audio_path?: string | null };
export type DictationItem = {
  id: string;
  version: number;
  title: string;
  title_vi: string | null;
  cefr: string | null;
  topic: string | null;
  audio_url: string | null;
  sentences: Sentence[];
  sort_order: number;
};
export type SentenceResult = { answers: string[]; marks: boolean[]; correct: number; total: number; hints: number; xp: number };
export type DictationAttempt = {
  id: string;
  item_ref: string;
  mode: DictationMode;
  current_index: number;
  results: (SentenceResult | null)[];
  hints: (number | null)[];
  accuracy: number | null;
  finished_at: string | null;
  created_at: string;
};

export const DICTATION_REVEAL_HINTS = 100;

export const estimatedSeconds = (item: DictationItem) =>
  Math.round(item.sentences.reduce((sum, sentence) => sum + dictationWords(sentence.text).length / 2.5 + 2, 0));

export function boxPositions(sentence: Sentence, mode: DictationMode): number[] {
  return mode === "full" ? dictationWords(sentence.text).map((_, index) => index) : [...sentence.blanks].sort((a, b) => a - b);
}

export function accuracyOf(results: (SentenceResult | null)[]): number {
  const scored = results.filter(Boolean) as SentenceResult[];
  const correct = scored.reduce((sum, result) => sum + result.correct, 0);
  const total = scored.reduce((sum, result) => sum + result.total, 0);
  return Math.round((1000 * correct) / Math.max(1, total)) / 10;
}

export function wrongWords(item: DictationItem, attempt: DictationAttempt): string[] {
  const words: string[] = [];
  attempt.results.forEach((result, index) => {
    if (!result) return;
    const sentenceWords = dictationWords(item.sentences[index].text);
    const positions = boxPositions(item.sentences[index], attempt.mode);
    result.marks.forEach((isRight, box) => {
      const word = sentenceWords[positions[box]];
      if (!isRight && word && !words.includes(word.toLowerCase())) words.push(word.toLowerCase());
    });
  });
  return words;
}
