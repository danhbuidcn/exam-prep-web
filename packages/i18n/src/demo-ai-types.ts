export type DemoAiText = {
  rules: {
    subjectVerb: string;
    article: string;
    chanceArticle: string;
    cannot: string;
    pastTense: string;
    aLotOf: string;
    veryGood: string;
    spendOn: string;
  };
  linkingWhy: string;
  developmentFix: string;
  developmentWhy: string;
  writing: {
    taskChart: string;
    taskEssay: string;
    coherence: string;
    lexical: string;
    grammar: string;
    strengths: string[];
    focusNext: string;
    improvement: { title: string; detail: string }[];
    keepPhraseMeaning: string;
    outline: string[];
  };
  speaking: {
    stressFix: string;
    stressWhy: string;
    fluency: string;
    lexical: string;
    grammar: string;
    pronunciation: string;
    strengths: string[];
    focusNext: string;
    tenseTitle: string;
    tensePoint: string;
    fillerTitle: string;
    fillerPoint: string;
    extendTitle: string;
    extendPoint: string;
    keepPhraseMeaning: string;
  };
  rewrite: { remaining: string; allFixed: string };
  short: { fixWhy: string; correct: string; summaryErrors: string; summaryClean: string; sentence: string; sentences: string };
  tools: {
    examinerClear: string;
    examinerTense: string;
    stressTip: string;
    vocabMeaning: string;
    grammarWrong: string;
    sentenceOk: string;
  };
};
