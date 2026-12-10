import type { DemoAiText } from "@exam-prep/i18n";

type RuleKey = keyof DemoAiText["rules"];
type Rule = { re: RegExp; fix: (m: string) => string; type: string; criterion: string; why: RuleKey };
export type FoundIssue = { criterion: string; type: string; index: number; quote: string; fix: string; why: string };

export const RULES: Rule[] = [
  {
    re: /\b(it|he|she|education|government) (also |still )?(have)\b/i,
    fix: (m) => m.replace(/have$/i, "has"),
    type: "Subject–verb agreement",
    criterion: "grammar",
    why: "subjectVerb",
  },
  {
    re: /\b(education|it|he|she) (help|make|go|want|like)\b/i,
    fix: (m) => `${m}s`,
    type: "Subject–verb agreement",
    criterion: "grammar",
    why: "subjectVerb",
  },
  {
    re: /\b(is|have|get) (good|big|great) (idea|job|chance|place)\b/i,
    fix: (m) => m.replace(/^(\w+) /, "$1 a "),
    type: "Article",
    criterion: "grammar",
    why: "article",
  },
  { re: /\bhave chance\b/i, fix: () => "have a chance", type: "Article", criterion: "grammar", why: "chanceArticle" },
  { re: /\bcan not\b/i, fix: () => "cannot", type: "Spelling / Form", criterion: "grammar", why: "cannot" },
  { re: /\bI go there last year\b/i, fix: () => "I went there last year", type: "Past tense", criterion: "grammar", why: "pastTense" },
  { re: /\ba lot of\b/i, fix: () => "a significant number of", type: "Word choice", criterion: "lexical", why: "aLotOf" },
  { re: /\bvery good\b/i, fix: () => "excellent", type: "Word choice", criterion: "lexical", why: "veryGood" },
  {
    re: /\bspend [\w ]{0,20}money for\b/i,
    fix: (m) => m.replace(/for$/i, "on"),
    type: "Collocation",
    criterion: "lexical",
    why: "spendOn",
  },
];

export function findIssues(texts: string[], speaking: boolean, text: DemoAiText): FoundIssue[] {
  const out: FoundIssue[] = [];
  texts.forEach((sentence, index) => {
    for (const rule of RULES) {
      const match = sentence.match(rule.re);
      if (match)
        out.push({
          criterion: rule.criterion,
          type: rule.type,
          index,
          quote: match[0],
          fix: rule.fix(match[0]),
          why: text.rules[rule.why],
        });
    }
  });
  if (!out.length && texts.length) {
    const first = texts.find((sentence) => sentence.split(/\s+/).length >= 3) ?? texts[0];
    const quote = first.split(/\s+/).slice(0, 3).join(" ");
    out.push({
      criterion: speaking ? "fluency" : "coherence",
      type: "Linking",
      index: texts.indexOf(first),
      quote,
      fix: `Moreover, ${quote.charAt(0).toLowerCase()}${quote.slice(1)}`,
      why: text.linkingWhy,
    });
  }
  return out;
}

export const fixAll = (sentence: string) =>
  RULES.reduce((acc, rule) => acc.replace(new RegExp(rule.re.source, "gi"), (match) => rule.fix(match)), sentence);

export const fill = (template: string, n: number) => template.replace("{n}", String(n));
