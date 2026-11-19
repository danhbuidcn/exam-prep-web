// Run: node --test content/scripts/word-groups/*.test.mjs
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

// ---- v2 ----
const exercises = () => ({
  fill: { q: "Yesterday there was heavy ___ in the city.", options: ["rain", "cloud", "sunny"], answer: 0, why_vi: "Chỗ trống cần danh từ chỉ mưa: rain." },
  coll: { q: "Chọn câu đúng:", options: ["We had heavy rain.", "We had strong rain.", "We had big rain."], answer: 0, why_vi: "Mưa lớn nói heavy rain." },
  form: { kind_vi: "Chọn từ đúng", q: "The weather was ___ all day.", options: ["wet", "rain", "storm"], answer: 0, why_vi: "Cần tính từ: wet." },
  listen: { say: "A strong wind blew all night.", hint_vi: "Nghe rồi gõ lại từ (gió).", answer: "wind" },
  recall: { q: "Từ nào chỉ nước từ trên trời rơi xuống?", options: ["rain", "wind", "storm"], answer: 0, why_vi: "rain là mưa." },
  write: { prompt_vi: "Viết 1 câu về thời tiết hôm nay, dùng ít nhất 2 từ của nhóm." },
});
const v2group = (extra = {}) => group({
  type: "topic", minutes: 8, hook_vi: "Vì sao trời có mưa mà lại có cả gió và bão?", link_vi: "Cả sáu từ cùng nói về một ngày thời tiết xấu từ nắng đến bão.",
  diagram: { kind: "buckets", buckets: [{ label_vi: "Trên trời", words: ["cloud", "wind", "storm"] }, { label_vi: "Cảm nhận", words: ["rain", "wet", "sunny"] }] },
  contrast: { title_vi: "storm và wind", rows: [{ label: "storm", note_vi: "bão, cả mưa và gió", example_en: "A storm hit the coast." }, { label: "wind", note_vi: "chỉ là gió", example_en: "The wind was strong." }] },
  exercises: exercises(), ...extra,
});
const runV2 = (g, entries = keys.map((k) => entry(k)), roots = []) => validate({ entries: wrap(entries, "e.jsonl"), groups: wrap([g], "g.jsonl"), roots: wrap(roots, "r.jsonl"), words: table });

test("a clean v2 topic group has no errors", () => {
  assert.deepEqual(runV2(v2group()).errors, []);
});

test("v2 group: hook, link, type and exercises are required", () => {
  const { errors } = runV2(v2group({ hook_vi: "Not Vietnamese at all here", link_vi: "", type: "mixed", exercises: { fill: exercises().fill } }));
  for (const re of [/hook_vi/, /link_vi/, /type "mixed"/, /exercises\.coll missing/, /exercises\.write missing/]) assert.ok(errors.some((e) => re.test(e)), `${re}\n${errors.join("\n")}`);
});

test("v2 exercises: answer index, blank, options and group words are checked", () => {
  const ex = exercises();
  ex.fill.q = "Yesterday there was heavy in the city.";
  ex.coll.answer = 3;
  ex.form.options = ["wet", "wet", "storm"];
  ex.fill.options = ["tomato", "cloud", "sunny"];
  ex.listen.answer = "snow";
  const { errors } = runV2(v2group({ exercises: ex }));
  for (const re of [/fill: q must contain ___/, /coll: answer must be the index/, /form: options must be distinct/, /fill: correct option "tomato" has no group word/, /listen: answer must be a form/]) {
    assert.ok(errors.some((e) => re.test(e)), `${re}\n${errors.join("\n")}`);
  }
});

test("v2 diagram: buckets must cover each group word exactly once", () => {
  const g = v2group({ diagram: { kind: "buckets", buckets: [{ label_vi: "Trên trời", words: ["cloud", "wind", "storm", "storm"] }, { label_vi: "Cảm nhận", words: ["rain", "snow"] }] } });
  const { errors } = runV2(g);
  assert.ok(errors.some((e) => /"snow" is not a group lemma/.test(e)), errors.join("\n"));
  assert.ok(errors.some((e) => /storm must appear exactly once/.test(e)), errors.join("\n"));
  assert.ok(errors.some((e) => /wet must appear exactly once/.test(e)), errors.join("\n"));
});

test("v2 diagram by type: synonym scale and family forms", () => {
  const scale = (items) => v2group({ type: "synonym", diagram: { kind: "scale", items } });
  const all = keys.map((k) => k.split(":")[0]);
  const ok = all.map((word, i) => ({ word, level: (i % 5) + 1, gloss_vi: "mức độ" }));
  assert.deepEqual(runV2(scale(ok)).errors, []);
  assert.ok(runV2(scale([...ok.slice(1), { word: "rain", level: 9, gloss_vi: "mức độ" }])).errors.some((e) => /level must be an integer 1-5/.test(e)));
  const family = (forms) => v2group({ type: "family", diagram: { kind: "family", base: "rain", forms } });
  assert.deepEqual(runV2(family([{ suffix: "-y", word: "wet", pos: "adjective", gloss_vi: "ướt" }, { suffix: "-s", word: "storm", pos: "noun", gloss_vi: "bão" }])).errors, []);
  assert.ok(runV2(family([{ suffix: "-y", word: "rain", pos: "noun", gloss_vi: "mưa" }, { suffix: "-s", word: "snow", pos: "noun", gloss_vi: "tuyết" }])).errors.length >= 2);
});

test("collocation group: phrase marks and verb rows", () => {
  const p = passage.replace("[[rain]]", "[[heavy rain|rain]]").replace("[[storm]]", "[[have a storm|storm]]");
  const g = v2group({
    type: "collocation", passage_en: p,
    diagram: { kind: "verbs", rows: [{ verb: "have", gist_vi: "trải qua", phrases: ["have a storm", "heavy rain"] }, { verb: "be", gist_vi: "ở trạng thái", phrases: ["be wet", "sunny weather", "dark clouds", "strong wind"] }] },
  });
  assert.deepEqual(runV2(g).errors, []);
  assert.ok(runV2({ ...g, type: "topic", diagram: v2group().diagram }).errors.some((e) => /mark "heavy rain" is not a form of rain/.test(e)));
});

test("entry v2: parts must spell the lemma and need why_vi", () => {
  const good = entry("storm:noun", { parts: [{ text: "stor", kind: "root", gloss_vi: "gốc" }, { text: "m", kind: "affix", gloss_vi: "đuôi" }], why_vi: "Từ này được ghép từ hai phần như trên." });
  assert.deepEqual(runV2(v2group(), keys.map((k) => (k === "storm:noun" ? good : entry(k)))).errors, []);
  const bad = entry("storm:noun", { parts: [{ text: "sto", kind: "root", gloss_vi: "gốc" }, { text: "rn", kind: "x", gloss_vi: "" }] });
  const { errors } = runV2(v2group(), keys.map((k) => (k === "storm:noun" ? bad : entry(k))));
  for (const re of [/do not spell the lemma/, /kind must be root or affix/, /gloss_vi missing/, /why_vi is required/]) assert.ok(errors.some((e) => re.test(e)), `${re}\n${errors.join("\n")}`);
});

test("root group: root exists, words are in its table and have a root part in its forms", () => {
  const root = {
    id: "wet", form: "-wet-", alt: "", forms: ["wet", "rain", "cloud", "storm", "sunny", "wind"], meaning_vi: "ướt", cefr: "A2", origin_note_vi: "Gốc tiếng Anh cổ nghĩa là ướt, do Claude tự viết.",
    table: [...keys], affixes: [{ text: "-y", gloss_vi: "có tính" }], groups: ["a2-environment-weather"],
  };
  const rootEntry = (k) => entry(k, { parts: [{ text: k.split(":")[0], kind: "root", gloss_vi: "gốc" }], why_vi: "Cả từ là một gốc, không có phần thêm." });
  const g = v2group({ type: "root", root: "wet", part: "1/1", diagram: null });
  assert.deepEqual(runV2(g, keys.map(rootEntry), [root]).errors, []);
  const missingRoot = runV2(g, keys.map(rootEntry), []).errors;
  assert.ok(missingRoot.some((e) => /root "wet" is not in roots/.test(e)), missingRoot.join("\n"));
  const wrongForm = runV2(g, keys.map(rootEntry), [{ ...root, forms: ["dry"], form: "-dry-" }]).errors;
  assert.ok(wrongForm.some((e) => /no root part in dry/.test(e)), wrongForm.join("\n"));
  const noParts = runV2(g, keys.map((k) => entry(k)), [root]).errors;
  assert.ok(noParts.some((e) => /needs parts \(root group\)/.test(e)), noParts.join("\n"));
  const badRoot = runV2(v2group(), keys.map((k) => entry(k)), [{ ...root, form: "wet", forms: [], table: ["snow:noun"] }]).errors;
  for (const re of [/form must look like/, /forms must be a list/, /table must list at least 6/]) assert.ok(badRoot.some((e) => re.test(e)), `${re}\n${badRoot.join("\n")}`);
});

test("legacy group without type is still checked the old way", () => {
  const { errors } = run(keys.map((k) => entry(k)), [group()]);
  assert.deepEqual(errors, []);
});
