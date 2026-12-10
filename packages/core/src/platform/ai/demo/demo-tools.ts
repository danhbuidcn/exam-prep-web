import type { DemoAiText } from "@exam-prep/i18n";
import { RULES, fill, fixAll } from "./demo-rules";

export function rewriteCheck(input: { issues: { id: string; quote: string }[]; rewrite: string }, text: DemoAiText) {
  const escape = (quote: string) => quote.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const remaining = input.issues
    .filter((issue) => new RegExp(`\\b${escape(issue.quote)}\\b`, "i").test(input.rewrite))
    .map((issue) => issue.id);
  return {
    fixed: remaining.length === 0,
    remaining_issues: remaining,
    feedback: remaining.length ? text.rewrite.remaining : text.rewrite.allFixed,
  };
}

export function gradeShortWriting(input: { numbered_sentences: string[]; word_count: number }, text: DemoAiText) {
  const sentences = input.numbered_sentences.map((s) => s.replace(/^\d+:\s*/, ""));
  const rows = sentences.map((sentence) => {
    const fixes = RULES.flatMap((rule) => {
      const match = sentence.match(rule.re);
      return match ? [{ from: match[0], to: rule.fix(match[0]) }] : [];
    });
    return {
      text: sentence,
      fixes,
      better: fixes.length ? fixAll(sentence) : null,
      why: fixes.length ? text.short.fixWhy : text.short.correct,
    };
  });
  const errors = rows.reduce((n, row) => n + row.fixes.length, 0);
  return {
    score: Math.max(4, 9 - errors),
    summary: errors ? text.short.summaryErrors : text.short.summaryClean,
    structure:
      input.word_count >= 60
        ? [
            { part: "topic", ok: true, note: fill(text.short.sentence, 1) },
            { part: "support", ok: sentences.length >= 3, note: fill(text.short.sentences, Math.max(2, sentences.length - 1)) },
            { part: "conclusion", ok: sentences.length >= 4, note: fill(text.short.sentence, sentences.length) },
            { part: "grammar", ok: true, note: "" },
          ]
        : undefined,
    sentences: rows,
  };
}

export function otherTasks(text: DemoAiText): Record<string, (input: Record<string, unknown>) => unknown> {
  return {
    examiner_answer: (input) => {
      const transcript = String(input.transcript ?? "");
      const fixed = fixAll(transcript);
      const word = transcript.split(/\s+/).find((w) => w.replace(/\W/g, "").length >= 8);
      return {
        bands: { fluency: 6, lexical: 6, grammar: fixed === transcript ? 6.5 : 5.5, pronunciation: 6 },
        comment: fixed === transcript ? text.tools.examinerClear : text.tools.examinerTense,
        better_answer: fixed === transcript ? `${transcript} For example, I do this almost every week.` : fixed,
        mispronounced: word ? [{ word: word.replace(/\W/g, ""), ipa: "/demo/", tip: text.tools.stressTip }] : [],
      };
    },
    vocab_lookup: () => ({
      meaningVi: text.tools.vocabMeaning,
      pos: "noun",
      definitionEn: "a test meaning",
      example: "This is an example.",
    }),
    grammar_check: () => ({ correct: false, noteVi: text.tools.grammarWrong }),
    vocab_sentence: (input) => ({
      usesWord: String(input.sentence ?? "")
        .toLowerCase()
        .includes(String(input.word ?? "").toLowerCase()),
      grammarOk: true,
      noteVi: text.tools.sentenceOk,
    }),
    grammar_sentence: () => ({ ok: true, issues: [] }),
    sample_writing: () => ({
      text: "Some people think that remote work helps everyone, and I agree to a large extent.\n\nFirst, workers save commuting time, which they can spend on rest or study.\n\nIn conclusion, remote work is useful when companies support their staff.",
      analysis: {
        structure: [{ quote: "I agree to a large extent", note: "Clear position in the first paragraph." }],
        vocab: [],
        grammar: [],
        cohesion: [{ quote: "In conclusion", note: "Signals the closing paragraph." }],
      },
    }),
  };
}
