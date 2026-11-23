// Run: node --test content/scripts/word-groups/*.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { loadWordsTable } from "./lib.mjs";
import { checkPlan, defaultPlan, earlierWords, parsePlan, pilotWords } from "./check-plan.mjs";

const table = new Map(["rain:noun:A1", "wet:adjective:A2", "cloud:noun:B1", "storm:noun:A2", "wind:noun:A2", "snow:noun:A1", "ice:noun:A2", "fog:noun:A2"].map((s) => {
  const [word, pos, cefr] = s.split(":");
  return [`${word}:${pos}`, { word, pos, cefr }];
}));
const plan = (rows) => `Part: \`a2\`\n\n| # | slug | type | cefr | topic | words |\n| --- | --- | --- | --- | --- | --- |\n${rows.join("\n")}\n`;
const row = (n, slug, type, cefr, topic, words) => `| ${n} | ${slug} | ${type} | ${cefr} | ${topic} | ${words} |`;
const six = "rain:noun, wet:adjective, storm:noun, wind:noun, snow:noun, ice:noun";

test("parsePlan reads part, slug, type, level, topic and words", () => {
  const rows = parsePlan(plan([row(1, "a2-environment-weather", "topic", "A2", "environment", six)]));
  assert.equal(rows.length, 1);
  assert.deepEqual([rows[0].part, rows[0].slug, rows[0].type, rows[0].words.length], ["a2", "a2-environment-weather", "topic", 6]);
});

test("a correct plan has no errors", () => {
  const { errors } = checkPlan(parsePlan(plan([row(1, "a2-environment-weather", "topic", "A2", "environment", six)])), table);
  assert.deepEqual(errors, []);
});

test("unknown word, repeated word, word count, level and slug errors", () => {
  const rows = parsePlan(plan([
    row(1, "a2-environment-weather", "topic", "A2", "environment", `${six}, hail:noun`),
    row(2, "a2-environment-weather-2", "topic", "A2", "environment", "rain:noun, cloud:noun, fog:noun"),
    row(3, "b1-home-wrong", "mixed", "A2", "environment", six.replace("rain", "fog")),
  ]));
  const { errors } = checkPlan(rows, table);
  for (const re of [/hail:noun is not in the words table/, /rain:noun is already in/, /3 words \(6-8\)/, /cloud:noun is B1, above the group level A2/, /type "mixed" invalid/, /slug must be/]) {
    assert.ok(errors.some((e) => re.test(e)), `${re}\n${errors.join("\n")}`);
  }
});

test("words used by other batches and unknown roots are errors", () => {
  const rows = parsePlan(plan([row(1, "a2-general-root-wet-x", "root", "A2", "general", six)]));
  const { errors } = checkPlan(rows, table, { usedElsewhere: new Map([["rain:noun", "pilot:x"]]), rootIds: new Set(["dry"]) });
  assert.ok(errors.some((e) => /rain:noun is already in pilot:x/.test(e)), errors.join("\n"));
  assert.ok(errors.some((e) => /root "wet" is not in roots/.test(e)), errors.join("\n"));
});

test("the real plan-v2.md is clean and every part of the first release has 50 groups", () => {
  const rows = parsePlan(readFileSync(defaultPlan, "utf8"));
  const { errors, stats } = checkPlan(rows, loadWordsTable(), { usedElsewhere: pilotWords() });
  assert.deepEqual(errors, []);
  for (const part of ["a2", "b1a", "b1b", "b2"]) assert.equal(stats.byPart[part], 50, part);
  for (const type of ["root", "topic", "family", "collocation", "synonym"]) assert.ok(stats.byType[type] > 0, type);
});

test("plan-v3 reuses no word of plan-v2 or of a written group", () => {
  const { errors, stats } = checkPlan(parsePlan(readFileSync("content/vocab/batches/plan-v3.md", "utf8")), loadWordsTable(), { usedElsewhere: earlierWords() });
  assert.deepEqual(errors, []);
  assert.ok(stats.groups > 0);
});
