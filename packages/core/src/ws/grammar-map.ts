// Fixed table: mistake type from grading → S3 grammar topic (slug of /ielts/grammar/[topic]). No match → no chip.
const MAP: [RegExp, string][] = [
  [/subject.?verb|agreement/i, "sva"],
  [/article/i, "articles"],
  [/past (simple|tense)|present vs past|verb tense|tense/i, "past-tenses"],
  [/present perfect/i, "present-perfect"],
  [/passive/i, "passive"],
  [/countable|plural|uncountable/i, "countable"],
  [/preposition/i, "prep-time-place"],
  [/verb form|gerund|infinitive/i, "verb-forms"],
  [/sentence (structure|type)|fragment|run-on|word order/i, "sentence-types"],
  [/adjective|adverb/i, "adj-adv"],
  [/comparative|superlative/i, "comparatives"],
  [/pronoun/i, "pronouns"],
  [/question/i, "questions"],
];

export function grammarTopicFor(type: string): string | null {
  return MAP.find(([re]) => re.test(type))?.[1] ?? null;
}
