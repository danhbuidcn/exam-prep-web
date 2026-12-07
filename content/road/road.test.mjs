// node --test content/road/*.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCurriculum } from "./build.mjs";
import { basesOf, checkRef, loadSources } from "./sources.mjs";
import { MAX_LESSON_MINUTES, MIN_SKILL_SHARE, skillShares, validate } from "./validate.mjs";

const src = loadSources();
const built = buildCurriculum(src);
const copy = () => structuredClone(built);
const errorsOf = (c) => validate(c, src).errors;
const day = (c, n) => c.days[n - 1];
/** The vocab_new item of the first day from `n` on that has one. */
const vocabFrom = (c, n) => c.days.slice(n - 1).find((d) => d.items.some((i) => i.kind === "vocab_new"));
const vocabItem = (d) => d.items.find((i) => i.kind === "vocab_new");

test("the built road passes every check", () => {
  assert.deepEqual(errorsOf(built), []);
  assert.equal(built.days_total, 364);
  assert.equal(built.units.length, 36);
});

test("every day leads with one required item and stays near 45 minutes", () => {
  for (const d of built.days) {
    assert.equal(d.items[0].required, true);
    assert.ok(d.items.length <= 3);
    const minutes = d.items.reduce((s, i) => s + i.minutes, 0);
    if (d.items[0].kind !== "milestone_check") assert.ok(minutes >= 40 && minutes <= 50, `day ${d.day}: ${minutes}`);
  }
});

test("a ref to missing content is an error", () => {
  const c = copy();
  const d = vocabFrom(c, 50);
  vocabItem(d).ref.push("group:b1-general-no-such-group");
  assert.ok(errorsOf(c).some((e) => e.startsWith(`day ${d.day}: group:b1-general-no-such-group: no such word group`)));
});

test("a day over 50 minutes, without a required first item, or with 4 items is an error", () => {
  const c = copy();
  day(c, 10).items[0].minutes += 20;
  day(c, 11).items[0].required = false;
  day(c, 12).items.push({ ...day(c, 12).items[2], required: false });
  const errors = errorsOf(c);
  assert.ok(errors.some((e) => e.startsWith("day 10:") && e.includes("minutes")));
  assert.ok(errors.includes("day 11: first item must be the required one"));
  assert.ok(errors.includes("day 12: 4 items (1–3)"));
});

test("teaching a derived word before its base is an error", () => {
  const c = copy();
  const vocabDays = c.days.filter((d) => d.items.some((i) => i.kind === "vocab_new"));
  const firstDay = new Map();
  for (const d of vocabDays) for (const r of d.items.find((i) => i.kind === "vocab_new").ref) for (const w of src.groups.get(r.slice(6)).words) firstDay.set(w.split(":")[0], { d, r });
  const known = new Set(firstDay.keys());
  const [lemma, base] = [...firstDay.keys()].flatMap((l) => basesOf(l, known).map((b) => [l, b])).find(([l, b]) => firstDay.get(b).d.day < firstDay.get(l).d.day);
  const derived = firstDay.get(lemma);
  const root = firstDay.get(base);
  const swap = (d, from, to) => { const item = d.items.find((i) => i.kind === "vocab_new"); item.ref[item.ref.indexOf(from)] = to; };
  swap(derived.d, derived.r, root.r);
  swap(root.d, root.r, derived.r);
  assert.ok(errorsOf(c).some((e) => e.startsWith(`word ${lemma} `) && e.includes(`before its base ${base}`)));
});

test("reviewing a group before it is taught is an error", () => {
  const c = copy();
  const later = vocabItem(vocabFrom(c, 200)).ref[0];
  const d = vocabFrom(c, 100);
  vocabItem(d).review.push(later);
  assert.ok(errorsOf(c).includes(`day ${d.day}: reviews ${later} before it is taught`));
});

test("a Format unit without enough writing is an error", () => {
  const c = copy();
  for (const d of c.days.filter((x) => x.unit === 20)) d.items = d.items.filter((i) => !i.kind.startsWith("writing"));
  assert.ok(errorsOf(c).some((e) => e.startsWith("unit 20: writing appears 0 times")));
});

test("refs name real content only", () => {
  assert.equal(checkRef("grammar:a1a2/to-be#3", src), null);
  assert.match(checkRef("grammar:a1a2/to-be#4", src), /not written/);
  assert.equal(checkRef("grammar:developing/relative", src), null);
  assert.equal(checkRef("test:reading-1#ielts-r-a1-g1", src), null);
  assert.match(checkRef("test:reading-1#ielts-l-a1-g1", src), /no such question group/);
  assert.equal(checkRef("pron:s7-7", src), null);
  assert.match(checkRef("pron:s7-8", src), /no such F8 step/);
  assert.match(checkRef("milestone:5", src, { milestones: 4 }), /no such milestone/);
});

test("word bases come from one prefix or suffix", () => {
  const known = new Set(["able", "care", "inform", "happy", "tidy"]);
  assert.deepEqual(basesOf("unable", known), ["able"]);
  assert.deepEqual(basesOf("careful", known), ["care"]);
  assert.deepEqual(basesOf("information", known), ["inform"]);
  assert.deepEqual(basesOf("happily", known), ["happy"]);
  assert.deepEqual(basesOf("untidy", known), ["tidy"]);
  assert.deepEqual(basesOf("table", known), []);
});

test("Listening and Speaking each take at least a quarter of all minutes", () => {
  const shares = skillShares(built);
  assert.ok(shares.listening >= MIN_SKILL_SHARE && shares.speaking >= MIN_SKILL_SHARE, JSON.stringify(shares));
  const c = copy();
  for (const d of c.days) for (const i of d.items) if (i.kind === "shadowing" || i.kind === "dictation") i.kind = "mistake_log";
  assert.ok(errorsOf(c).some((e) => e.startsWith("listening is")));
});

test("a card lesson over its minute cap is an error", () => {
  const c = copy();
  const item = c.days.flatMap((d) => d.items).find((i) => i.kind === "grammar");
  item.minutes = MAX_LESSON_MINUTES + 8;
  assert.ok(errorsOf(c).some((e) => e.includes(`grammar takes ${item.minutes} minutes`)));
});

test("no test section is used more than twice on the road", () => {
  const uses = new Map();
  for (const d of built.days) for (const i of d.items) if (typeof i.ref === "string" && /^test:[^#]+#s\d+$/.test(i.ref)) uses.set(i.ref, (uses.get(i.ref) ?? 0) + 1);
  const over = [...uses].filter(([, n]) => n > 2);
  assert.deepEqual(over, []);
});

test("every IELTS test is used on the road", () => {
  const used = new Set(built.days.flatMap((d) => d.items).map((i) => (typeof i.ref === "string" && i.ref.match(/^test:([^#]+)#s\d+$/))?.[1]));
  assert.deepEqual([...src.tests.keys()].filter((file) => !used.has(file)), []);
});
