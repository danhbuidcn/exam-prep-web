// S4 F9 short writing: prompts and submit rules. Pure (the web app imports it in the browser).
import { countWords, splitSentences } from "./text";

export type ShortMode = "sentence" | "paragraph";

/** Foundation units with short writing: sentences in 3–7, a paragraph in 8–12. */
export const SHORT_FIRST_UNIT = 3;
export const SHORT_LAST_UNIT = 12;
export const shortModeOf = (unit: number): ShortMode => (unit <= 7 ? "sentence" : "paragraph");

export const SENTENCES_NEEDED = 3;
export const SENTENCE_MIN_WORDS = 5;
export const PARAGRAPH_MIN_WORDS = 80;
export const PARAGRAPH_MAX_WORDS = 120;

/** Sentences of at least 5 words (shorter ones do not count toward the 3). */
export const longSentences = (text: string): number => splitSentences(text).filter((s) => countWords(s) >= SENTENCE_MIN_WORDS).length;

export function canSubmitShort(mode: ShortMode, text: string): boolean {
  return mode === "sentence" ? longSentences(text) >= SENTENCES_NEEDED : countWords(text) >= PARAGRAPH_MIN_WORDS;
}

/**
 * Prompt of each unit, 2 variants (the learner alternates between them). The web app shows `sw.prompt.u{unit}v{variant}`;
 * the English task below is what the AI grades against. `grammar` = the unit's grammar (`road.grammar.<slug>`).
 */
export const SHORT_PROMPTS: Record<number, { grammar: string; grammarEn: string; tasks: readonly [string, string] }> = {
  3: {
    grammar: "word-classes",
    grammarEn: "parts of speech and word order (adjective before noun, adverb placement)",
    tasks: ["Write 3 sentences about your school or class. Put an adjective before a noun in each sentence.", "Write 3 sentences about your favourite teacher, using adjectives and adverbs in the right place."],
  },
  4: {
    grammar: "simple-tenses",
    grammarEn: "simple tenses (present simple, past simple, future with will)",
    tasks: ["Write 3 sentences in the past simple about what you did last weekend to stay healthy.", "Write 3 sentences about your health habits: one in the present simple, one in the past simple and one with will."],
  },
  5: {
    grammar: "continuous",
    grammarEn: "continuous tenses (present continuous, past continuous)",
    tasks: ["Write 3 sentences in the present continuous about what people at your school or workplace are doing now.", "Write 3 sentences in the past continuous about what you and your family were doing at 8 o'clock yesterday morning."],
  },
  6: {
    grammar: "perfect",
    grammarEn: "the present perfect (has/have + past participle)",
    tasks: ["Write 3 sentences in the present perfect about things you have done to protect the environment.", "Write 3 sentences in the present perfect about changes in your neighbourhood."],
  },
  7: {
    grammar: "comparison",
    grammarEn: "comparatives and superlatives",
    tasks: ["Write 3 sentences comparing two places you have visited, using comparatives and superlatives.", "Write 3 sentences comparing travelling by bus, by train and by plane."],
  },
  8: {
    grammar: "conjunctions",
    grammarEn: "conjunctions and compound sentences (and, but, so, because, however)",
    tasks: ["Write a paragraph (80–120 words) about how your phone helps you study. Join ideas with and, but, so and because.", "Write a paragraph (80–120 words) about the good and bad sides of online learning, using linking words (and, but, so, however, because)."],
  },
  9: {
    grammar: "relative",
    grammarEn: "relative clauses (who, which, that, where)",
    tasks: ["Write a paragraph (80–120 words) about a TV programme or YouTube channel you like, with at least one relative clause (who / which / that).", "Write a paragraph (80–120 words) about a person you admire, with at least one relative clause (who / which / that)."],
  },
  10: {
    grammar: "passive",
    grammarEn: "the passive voice",
    tasks: ["Write a paragraph (80–120 words) about how your city has changed, using the passive (was built, has been opened…).", "Write a paragraph (80–120 words) about how rubbish is collected and recycled in your city, using the passive."],
  },
  11: {
    grammar: "conditionals",
    grammarEn: "conditional sentences (if … will, if … would)",
    tasks: ["Write a paragraph (80–120 words) about what would happen if your city built more sports centres, using conditionals.", "Write a paragraph (80–120 words) about a sport you want to try and what you will do if you have time, using conditionals."],
  },
  12: {
    grammar: "complex",
    grammarEn: "complex sentences (noun clauses, adverb clauses with because, although, when)",
    tasks: ["Write a paragraph (80–120 words) about your favourite food and why you like it, using complex sentences (because, although, when, what I like is…).", "Write a paragraph (80–120 words) about whether fast food is good or bad for young people, using complex sentences (although, while, I believe that…)."],
  },
};

/** A unit with short writing for `mode` (out-of-range units fall back to the first unit of the mode). */
export function shortUnitFor(unit: number | null, mode: ShortMode): number {
  if (unit != null && unit >= SHORT_FIRST_UNIT && unit <= SHORT_LAST_UNIT && shortModeOf(unit) === mode) return unit;
  return mode === "sentence" ? SHORT_FIRST_UNIT : 8;
}
