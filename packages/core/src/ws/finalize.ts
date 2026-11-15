// Server checks on a grading result before it is shown: own word count, own overall band, drop issues
// whose quote is not in the learner's text, distribution that sums to 100.
import type { SpeakingResult, WritingResult } from "./ai-handlers";
import { cefrFromBand, criteriaBand, roundHalfBand } from "./text";

const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
const contains = (haystack: string, needle: string) => needle.length > 0 && norm(haystack).includes(norm(needle));

function normaliseDistribution(d: Partial<Record<string, number>>): Record<string, number> {
  const keys = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const values = keys.map((k) => Math.max(0, Number(d[k]) || 0));
  const sum = values.reduce((a, b) => a + b, 0);
  if (sum <= 0) return {};
  const scaled = values.map((v) => Math.round((v / sum) * 100));
  scaled[scaled.indexOf(Math.max(...scaled))] += 100 - scaled.reduce((a, b) => a + b, 0);
  return Object.fromEntries(keys.map((k, i) => [k, scaled[i]]));
}

/** Exactly one priority item, first in the list. */
function orderImprovement<T extends { priority: boolean }>(items: T[]): T[] {
  const first = Math.max(0, items.findIndex((x) => x.priority));
  return items.map((x, i) => ({ ...x, priority: i === first })).sort((a, b) => Number(b.priority) - Number(a.priority)).slice(0, 3);
}

export function finalizeWriting(raw: WritingResult, input: { text: string; sentences: string[]; wordCount: number }): WritingResult & { bands: WritingResult["bands"] & { overall: number } } {
  const bands = {
    task: roundHalfBand(raw.bands.task),
    coherence: roundHalfBand(raw.bands.coherence),
    lexical: roundHalfBand(raw.bands.lexical),
    grammar: roundHalfBand(raw.bands.grammar),
  };
  const overall = criteriaBand([bands.task, bands.coherence, bands.lexical, bands.grammar]);
  const issues = raw.issues
    .filter((i) => contains(input.text, i.quote))
    .map((i, k) => {
      const at = input.sentences.findIndex((s) => contains(s, i.quote));
      return { ...i, id: `i${k + 1}`, sentence_index: contains(input.sentences[i.sentence_index] ?? "", i.quote) ? i.sentence_index : Math.max(0, at) };
    });
  const upgrades = raw.sentence_upgrades
    .map((u) => ({ ...u, original: input.sentences[u.sentence_index] && contains(input.sentences[u.sentence_index], u.original.slice(0, 20)) ? input.sentences[u.sentence_index] : u.original }))
    .filter((u) => contains(input.text, u.original));
  return {
    ...raw,
    word_count: input.wordCount,
    bands: { ...bands, overall },
    cefr: cefrFromBand(overall),
    issues,
    sentence_upgrades: upgrades,
    improvement: orderImprovement(raw.improvement),
    vocab_distribution: normaliseDistribution(raw.vocab_distribution),
  };
}

export function finalizeSpeaking(
  raw: SpeakingResult,
  answers: { index: number; part: number; transcript: string }[],
): SpeakingResult & { bands: SpeakingResult["bands"] & { overall: number } } {
  const bands = {
    fluency: roundHalfBand(raw.bands.fluency),
    lexical: roundHalfBand(raw.bands.lexical),
    grammar: roundHalfBand(raw.bands.grammar),
    pronunciation: roundHalfBand(raw.bands.pronunciation),
  };
  const overall = criteriaBand([bands.fluency, bands.lexical, bands.grammar, bands.pronunciation]);
  const byIndex = new Map(answers.map((a) => [a.index, a.transcript]));
  const inAnswer = (index: number, quote: string) => contains(byIndex.get(index) ?? "", quote);
  const issues = raw.issues
    .map((i) => (inAnswer(i.answer_index, i.quote) ? i : { ...i, answer_index: answers.find((a) => contains(a.transcript, i.quote))?.index ?? -1 }))
    .filter((i) => i.answer_index >= 0)
    .map((i, k) => ({ ...i, id: `s${k + 1}` }));
  return {
    ...raw,
    // Audio is not sent to the model yet (S8 adds it), so pronunciation is always an estimate from the transcript.
    pronunciation_basis: "transcript",
    bands: { ...bands, overall },
    cefr: cefrFromBand(overall),
    issues,
    better_answers: raw.better_answers.filter((b) => byIndex.has(b.answer_index)),
    sentence_upgrades: raw.sentence_upgrades.filter((u) => inAnswer(u.answer_index, u.original)),
    improvement: orderImprovement(raw.improvement),
    vocab_distribution: normaliseDistribution(raw.vocab_distribution),
    parts_graded: [...new Set(answers.map((a) => a.part))].sort(),
  };
}

/** Mistake types of one graded piece, each once (2 issues of the same type in one piece count 1). */
export function mistakeTypes<T extends { type: string; criterion: string; quote: string; fix: string }>(issues: T[]): T[] {
  const seen = new Map<string, T>();
  for (const i of issues) if (!seen.has(i.type)) seen.set(i.type, i);
  return [...seen.values()];
}
