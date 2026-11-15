// Run: node --test content/scripts/word-groups/
import assert from "node:assert/strict";
import { test } from "node:test";
import { containsForm, hasVietnamese, ipaStyleProblems, isIpa, normalizeIpa, parseMarks, stripMarks, wordForms } from "./lib.mjs";
import { validate } from "./validate.mjs";

test("wordForms: regular verb, noun, adjective and multi-word forms", () => {
  assert.ok(wordForms("pollute", "verb").has("polluted"));
  assert.ok(wordForms("pollute", "verb").has("polluting"));
  assert.ok(wordForms("pollute", "verb").has("pollutes"));
  assert.ok(wordForms("stop", "verb").has("stopped"));
  assert.ok(wordForms("travel", "verb").has("travelled"));
  assert.ok(wordForms("study", "verb").has("studied"));
  assert.ok(wordForms("study", "verb").has("studies"));
  assert.ok(wordForms("die", "verb").has("dying"));
  assert.ok(wordForms("box", "noun").has("boxes"));
  assert.ok(wordForms("city", "noun").has("cities"));
  assert.ok(wordForms("dirty", "adjective").has("dirtier"));
  assert.ok(wordForms("big", "adjective").has("biggest"));
  assert.ok(wordForms("pocket money", "noun").has("pocket money"));
  assert.ok(wordForms("traffic jam", "noun").has("traffic jams"));
  assert.ok(wordForms("go", "verb", ["went", "gone"]).has("went"));
  assert.ok(!wordForms("pollute", "verb").has("pollution"));
});

test("containsForm matches whole words only, any case", () => {
  const forms = wordForms("rain", "verb");
  assert.ok(containsForm("It rained all night.", forms));
  assert.ok(containsForm("Rain is common in May.", forms));
  assert.ok(!containsForm("We bought a raincoat.", forms));
  assert.ok(containsForm("We got stuck in two traffic jams.", wordForms("traffic jam", "noun")));
});

test("isIpa accepts IPA and rejects plain spelling", () => {
  assert.ok(isIpa("/pəˈluːt/"));
  assert.ok(isIpa("/ˈtʃɪl.dɹən/"));
  assert.ok(isIpa("/ˈwɔːtə(r)/"));
  assert.ok(isIpa("/ˈɡɑɹ.bɪdʒ/"));
  assert.ok(!isIpa("pəˈluːt"));
  assert.ok(!isIpa("/pollute/"));
  assert.ok(!isIpa("/ˈyes/"));
  assert.ok(!isIpa(""));
});

test("ipaStyleProblems enforces one notation for UK and US", () => {
  assert.deepEqual(ipaStyleProblems("/pəˈluːt/", "uk"), []);
  assert.deepEqual(ipaStyleProblems("/pəˈluːt/", "us"), []);
  assert.deepEqual(ipaStyleProblems("/ˈhæpi/", "uk"), []);
  assert.deepEqual(ipaStyleProblems("/ˈtempərətʃə/", "uk"), []);
  assert.deepEqual(ipaStyleProblems("/ˈtempərətʃɚ/", "us"), []);
  assert.deepEqual(ipaStyleProblems("/ˈɝːli/", "us"), []);
  assert.deepEqual(ipaStyleProblems("/ɔɪl/", "us"), []);
  assert.deepEqual(ipaStyleProblems("/ˈrʌbɪʃ/", "uk"), []);
  assert.equal(ipaStyleProblems("/ˈtʃɪl.dɹən/", "uk").length, 1);
  assert.equal(ipaStyleProblems("/stɔːrm/", "uk").length, 1);
  assert.equal(ipaStyleProblems("/ˈboʊnəs/", "uk").length, 1);
  assert.equal(ipaStyleProblems("/ˈbəʊnəs/", "us").length, 1);
  assert.equal(ipaStyleProblems("/hit/", "us").length, 1);
});

test("normalizeIpa converts mechanical Wiktionary differences", () => {
  assert.equal(normalizeIpa("/ˈlɛk.t͡ʃə/"), "/ˈlektʃə/");
  assert.equal(normalizeIpa("[stɑːf]"), "/stɑːf/");
  assert.equal(normalizeIpa("/tɔː(ɹ)/"), "/tɔː/");
  assert.equal(normalizeIpa("/ˌvɒl(ə)nˈtɪə/"), "/ˌvɒlənˈtɪə/");
  assert.equal(normalizeIpa("/ˈhɑːmfl̩/"), "/ˈhɑːmfl/");
});

test("hasVietnamese needs diacritics in longer text", () => {
  assert.ok(hasVietnamese("làm ô nhiễm"));
  assert.ok(hasVietnamese("bia"));
  assert.ok(!hasVietnamese("the factory pollutes the river"));
  assert.ok(!hasVietnamese(""));
  assert.ok(!hasVietnamese(null));
});

test("parseMarks and stripMarks", () => {
  const p = "The [[smoke]] from [[factories|factory]] is bad.";
  assert.deepEqual(parseMarks(p), [{ surface: "smoke", lemma: "smoke" }, { surface: "factories", lemma: "factory" }]);
  assert.equal(stripMarks(p), "The smoke from factories is bad.");
});

// ---- validate() on small fixtures ----
const table = new Map(
  ["rain:noun:A1", "wet:adjective:A2", "cloud:noun:A2", "storm:noun:A2", "sunny:adjective:A1", "wind:noun:A2", "freeze:verb:B1"].map((s) => {
    const [lemma, pos, cefr] = s.split(":");
    return [`${lemma}:${pos}`, { word: lemma, pos, cefr }];
  }),
);
const sense = (lemma) => ({
  definition_en: `a simple definition for this word`,
  meaning_vi: "nghĩa tiếng Việt",
  pattern: null,
  register: null,
  examples: [
    { en: `This sentence has ${lemma} in it.`, vi: "Câu này có từ đó ở trong." },
    { en: `Another ${lemma} sentence here.`, vi: "Một câu khác ở đây." },
  ],
});
const entry = (key, extra = {}) => {
  const [lemma, pos] = key.split(":");
  return {
    lemma, pos, cefr: table.get(key).cefr, ipa_uk: "/reɪn/", ipa_us: "/reɪn/", senses: [sense(lemma)],
    collocations: [`heavy ${lemma}`, `${lemma} today`], family: [], synonyms: [], antonyms: [],
    mistakes_vi: [{ wrong: `a ${lemma}s`, right: lemma, note_vi: "không đếm được" }], ielts_tip: "Dùng khi nói về thời tiết trong Speaking Part 1.",
    ...(pos === "adjective" || pos === "verb" ? { senses: [{ ...sense(lemma), pattern: `be ${lemma}` }] } : {}),
    ...extra,
  };
};
const keys = ["rain:noun", "wet:adjective", "cloud:noun", "storm:noun", "sunny:adjective", "wind:noun"];
const passage =
  "Yesterday the weather changed many times. In the morning it was [[sunny]] and warm, so we walked to the park. " +
  "Then dark [[clouds|cloud]] came from the sea and a strong [[wind]] started to blow. Soon heavy [[rain]] fell, " +
  "and everything was [[wet]]. By the evening a big [[storm]] had arrived, with thunder and lightning over the city. " +
  "We stayed at home, drank hot tea and watched the sky from the window. Our neighbours said it was the worst weather of the year, " +
  "but the next day was calm and bright again.";
const group = (extra = {}) => ({
  slug: "a2-environment-weather", title_en: "Weather", title_vi: "Thời tiết", cefr: "A2", topic: "environment",
  words: keys, passage_en: passage, passage_vi: "Hôm qua thời tiết thay đổi nhiều lần trong ngày.", contrast: null, ...extra,
});
const wrap = (items, file) => items.map((value, i) => ({ file, line: i + 1, value }));
const run = (entries, groups) => validate({ entries: wrap(entries, "e.jsonl"), groups: wrap(groups, "g.jsonl"), words: table });

test("a clean fixture has no errors", () => {
  const { errors } = run(keys.map((k) => entry(k)), [group()]);
  assert.deepEqual(errors, []);
});

test("example without the headword is an error", () => {
  const bad = entry("rain:noun");
  bad.senses[0].examples[1].en = "It was very cold yesterday.";
  const { errors } = run([bad, ...keys.slice(1).map((k) => entry(k))], [group()]);
  assert.ok(errors.some((e) => /example 2 does not contain/.test(e)), errors.join("\n"));
});

test("missing fields, bad IPA, missing VI, duplicates are errors", () => {
  const bad = entry("rain:noun", { ipa_uk: "/rain/", ielts_tip: "" });
  bad.senses[0].examples[0].vi = "";
  const { errors } = run([bad, entry("rain:noun"), ...keys.slice(1).map((k) => entry(k))], [group()]);
  for (const re of [/ipa_uk/, /ielts_tip/, /examples\[0\]\.vi/, /duplicate entry rain:noun/]) assert.ok(errors.some((e) => re.test(e)), `${re}\n${errors.join("\n")}`);
});

test("passage must mark every group word with a real form", () => {
  const g = group({ passage_en: passage.replace("[[storm]]", "storm").replace("[[wet]]", "[[wetter|rain]]") });
  const { errors } = run(keys.map((k) => entry(k)), [g]);
  assert.ok(errors.some((e) => /storm:noun is not marked/.test(e)), errors.join("\n"));
  assert.ok(errors.some((e) => /"wetter" is not a form of rain/.test(e)), errors.join("\n"));
});

test("group word without entry, unknown word, word in two groups", () => {
  const g2 = group({ slug: "a2-environment-weather-2", words: [...keys.slice(0, 5), "freeze:verb"] });
  const { errors } = run(keys.slice(1).map((k) => entry(k)), [group({ words: [...keys.slice(0, 5), "snow:noun"] }), g2]);
  assert.ok(errors.some((e) => /rain:noun has no entry/.test(e)), errors.join("\n"));
  assert.ok(errors.some((e) => /snow:noun is not in the words table/.test(e)), errors.join("\n"));
  assert.ok(errors.some((e) => /cloud:noun is already in group a2-environment-weather/.test(e)), errors.join("\n"));
});

test("passage length outside 80-120 words is an error", () => {
  const { errors } = run(keys.map((k) => entry(k)), [group({ passage_en: keys.map((k) => `[[${k.split(":")[0]}]]`).join(" ") })]);
  assert.ok(errors.some((e) => /passage_en has 6 words/.test(e)), errors.join("\n"));
});
