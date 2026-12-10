import type { DemoAiText } from "@exam-prep/i18n";
import { findIssues, fixAll } from "./demo-rules";

export function gradeWriting(
  input: { task: number; word_count: number; minimum_words: number; numbered_sentences: string[] },
  text: DemoAiText,
) {
  const sentences = input.numbered_sentences.map((s) => s.replace(/^\d+:\s*/, ""));
  const short = input.word_count < input.minimum_words;
  const found = findIssues(sentences, false, text);
  const base = short ? 5.5 : 6.5;
  const grammar = Math.max(4, base - 0.5 * Math.min(2, found.filter((i) => i.criterion === "grammar").length));
  const issues = found.map((i, k) => ({
    id: `i${k + 1}`,
    criterion: i.criterion,
    type: i.type,
    sentence_index: i.index,
    quote: i.quote,
    fix: i.fix,
    why: i.why,
  }));
  const second = Math.min(1, sentences.length - 1);
  issues.push({
    id: `i${issues.length + 1}`,
    criterion: "task",
    type: "Development",
    sentence_index: second,
    quote: sentences[second].split(/\s+/).slice(0, 4).join(" "),
    fix: text.developmentFix,
    why: text.developmentWhy,
  });
  const weak = [...new Set(found.map((i) => i.index))].slice(0, 5);
  const words = text.writing;
  return {
    word_count: input.word_count,
    bands: { task: base, coherence: base, lexical: base - 0.5, grammar, overall: 9 },
    cefr: "B2",
    sub_scores: {
      task: { addressing: 7, development: 6, position: 7, format: 6 },
      coherence: { organisation: 7, paragraphing: 6, linking: 6 },
      lexical: { range: 6, accuracy: 6, collocation: 5 },
      grammar: { range: 6, accuracy: 5, punctuation: 7 },
    },
    criteria_comments: {
      task: input.task === 1 ? words.taskChart : words.taskEssay,
      coherence: words.coherence,
      lexical: words.lexical,
      grammar: words.grammar,
    },
    strengths: words.strengths,
    focus_next: { criterion: "grammar", comment: words.focusNext },
    improvement: words.improvement.map((item, index) => ({ ...item, priority: index === 0 })),
    issues,
    sentence_upgrades: (weak.length ? weak : [0]).map((i) => ({
      sentence_index: i,
      original: sentences[i],
      upgraded: fixAll(sentences[i]),
      keep_phrases: [{ phrase: "a significant number of", meaning_vi: words.keepPhraseMeaning }],
    })),
    vocab_distribution: { A1: 20, A2: 30, B1: 30, B2: 15, C1: 5, C2: 0 },
    rephrase: [{ phrase: "a lot of", count: 2, alternatives: ["a significant number of", "plenty of"] }],
    outline: [
      { idea: words.outline[0], upgraded: "While this idea has clear benefits, it should not be applied without limits." },
      { idea: words.outline[1], upgraded: "The main reason is that high costs prevent many people from taking part." },
    ],
    improved_version: fixAll(sentences.join(" ")),
  };
}
