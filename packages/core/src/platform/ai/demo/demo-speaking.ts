import type { DemoAiText } from "@exam-prep/i18n";
import { fill, findIssues, fixAll } from "./demo-rules";

export function gradeSpeaking(
  input: { parts: number[]; answers: { index: number; part: number; transcript: string; metrics: { wpm: number } }[] },
  text: DemoAiText,
) {
  const words = text.speaking;
  const found = findIssues(
    input.answers.map((a) => a.transcript),
    true,
    text,
  );
  const first = input.answers[0];
  const firstWord = first?.transcript.split(/\s+/).find((w) => w.length > 6) ?? first?.transcript.split(/\s+/)[0] ?? "the";
  const issues: Record<string, unknown>[] = found.map((i, k) => ({
    id: `s${k + 1}`,
    criterion: i.criterion,
    type: i.type,
    answer_index: input.answers[i.index].index,
    quote: i.quote,
    fix: i.fix,
    why: i.why,
  }));
  if (first)
    issues.push({
      id: `s${issues.length + 1}`,
      criterion: "pronunciation",
      type: "Word stress",
      answer_index: first.index,
      quote: firstWord.replace(/[^\w'-]/g, ""),
      fix: words.stressFix,
      why: words.stressWhy,
      ipa: "",
    });
  return {
    bands: { fluency: 6.5, lexical: 6, grammar: 6, pronunciation: 6, overall: 9 },
    pronunciation_basis: "transcript",
    cefr: "B2",
    sub_scores: {
      fluency: { fluency: 7, cohesion: 6, development: 6 },
      lexical: { range: 6, accuracy: 6, collocation: 6 },
      grammar: { range: 6, accuracy: 6 },
      pronunciation: { sounds: 6, stress_rhythm: 6, intonation: 6 },
    },
    criteria_comments: { fluency: words.fluency, lexical: words.lexical, grammar: words.grammar, pronunciation: words.pronunciation },
    strengths: words.strengths,
    focus_next: { criterion: "grammar", comment: words.focusNext },
    improvement: [
      { title: words.tenseTitle, points: [fill(words.tensePoint, (first?.index ?? 0) + 1)], priority: true },
      { title: words.fillerTitle, points: [words.fillerPoint], priority: false },
      { title: words.extendTitle, points: [words.extendPoint], priority: false },
    ],
    issues,
    better_answers: input.answers.map((a) => ({
      answer_index: a.index,
      text: `${fixAll(a.transcript)} For example, this really matters to me.`,
    })),
    sentence_upgrades: input.answers.slice(0, 3).map((a) => {
      const sentence = a.transcript.split(/(?<=[.!?])\s+/)[0];
      return {
        answer_index: a.index,
        original: sentence,
        upgraded: fixAll(sentence),
        structure: "Answer → reason → example",
        keep_phrases: [{ phrase: "broaden their horizons", meaning_vi: words.keepPhraseMeaning }],
      };
    }),
    vocab_distribution: { A1: 25, A2: 35, B1: 25, B2: 12, C1: 3, C2: 0 },
    rephrase: [{ phrase: "very good", count: 2, alternatives: ["excellent", "outstanding"] }],
    parts_graded: input.parts,
  };
}
