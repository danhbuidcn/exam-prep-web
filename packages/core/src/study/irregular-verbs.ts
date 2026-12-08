import data from "../../../../content/grammar/irregular-verbs.json";

/** How the three forms change: AAA cut-cut-cut · ABB buy-bought-bought · ABC go-went-gone · ABA come-came-come · AAB beat-beat-beaten. */
export type VerbPattern = "AAA" | "ABB" | "ABC" | "ABA" | "AAB";
export type IrregularVerb = { base: string; past: string; pp: string; vi: string; pattern: VerbPattern; level: "A1" | "A2" | "B1" | "B2" };

export const VERB_PATTERNS: VerbPattern[] = ["AAA", "ABB", "ABC", "ABA", "AAB"];
export const IRREGULAR_VERBS = data.verbs as IrregularVerb[];

/** The accepted spellings of a form ("learnt/learned" → both). */
export const variants = (form: string) => form.split("/").map((v) => v.trim()).filter(Boolean);

const clean = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** The learner's answer is one of the accepted spellings (case and spaces ignored). */
export const matchesForm = (given: string, form: string) => variants(form).some((v) => clean(v) === clean(given));

/** Pattern the forms really follow (first spelling of each), to check the data. */
export function patternOf(v: Pick<IrregularVerb, "base" | "past" | "pp">): VerbPattern {
  const [a, b, c] = [v.base, variants(v.past)[0], variants(v.pp)[0]];
  if (a === b && b === c) return "AAA";
  if (a === b) return "AAB";
  if (b === c) return "ABB";
  if (a === c) return "ABA";
  return "ABC";
}

/** `n` verbs for one practice round, in a shuffled order (`random` is injectable for tests). */
export function quizRound(verbs: IrregularVerb[], n: number, random: () => number = Math.random): IrregularVerb[] {
  const pool = [...verbs];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
