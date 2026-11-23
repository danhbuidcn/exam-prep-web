// Unit tests for docs/specs/design/demo/js/engine.js. Run: node tools/engine.test.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { create } = require("../docs/specs/design/demo/js/engine.js");

const mk = (o = {}) => create({ today: "2026-11-18", baseStreak: 6, baseXp: 860, aiDelay: 0, ...o });
let n = 0;
const t = (name, fn) => { fn(); n++; console.log("ok -", name); };

t("done twice does not add XP twice", () => {
  const e = mk();
  const a = e.progress.done("vocab", "g1", { score: 60, xp: 10 });
  const b = e.progress.done("vocab", "g1", { score: 90, xp: 10 });
  assert.equal(a.fresh, true); assert.equal(b.fresh, false); assert.equal(b.xp, 0);
  assert.equal(e.xpToday(), 10); assert.equal(e.xpTotal(), 870);
  assert.equal(e.progress.get("vocab", "g1").score, 90);
  assert.equal(e.progress.list("vocab").length, 1); assert.ok(e.progress.isDone("vocab", "g1")); assert.ok(!e.progress.isDone("vocab", "g2"));
});
t("progress event fires", () => {
  const e = mk(); let got = null; e.on("progress", (d) => { got = d; });
  e.progress.done("test", "x", { xp: 5 }); assert.equal(got.kind, "test");
});
t("streak: base, today, next day, midnight gap", () => {
  const e = mk();
  assert.equal(e.streak(), 6); assert.equal(e.dailyGoalMet(), false);
  e.progress.done("a", "1", { xp: 5 }); assert.equal(e.streak(), 7); assert.equal(e.dailyGoalMet(), true);
  e.nextDay(); assert.equal(e.today(), "2026-11-19"); assert.equal(e.streak(), 7); assert.equal(e.dailyGoalMet(), false);
  e.nextDay(); assert.equal(e.streak(), 0);                      // bỏ lỡ 1 ngày → chuỗi về 0
  e.progress.done("a", "2", { xp: 5 }); assert.equal(e.streak(), 1);
});
t("streak crosses month end", () => {
  const e = mk({ today: "2026-11-30", baseStreak: 0 });
  e.progress.done("a", "1", { xp: 1 }); e.nextDay(); assert.equal(e.today(), "2026-12-01");
  e.progress.done("a", "2", { xp: 1 }); assert.equal(e.streak(), 2);
});
t("srs Leitner boxes and intervals", () => {
  const e = mk();
  assert.equal(e.srs.schedule("w", true).box, 2); assert.equal(e.srs.get("w").due, "2026-11-19");
  e.srs.schedule("w", true); assert.equal(e.srs.get("w").box, 3); assert.equal(e.srs.get("w").due, "2026-11-21");
  e.srs.schedule("w", true); e.srs.schedule("w", true); e.srs.schedule("w", true);
  assert.equal(e.srs.get("w").box, 5); assert.equal(e.srs.get("w").due, "2026-12-04");
  e.srs.schedule("w", false); assert.equal(e.srs.get("w").box, 1); assert.equal(e.srs.get("w").due, "2026-11-18");
});
t("srs.due lists only due words, limit works", () => {
  const e = mk();
  e.srs.schedule("a", true); e.srs.schedule("b", true);
  assert.equal(e.srs.due().length, 0);
  e.nextDay(); assert.deepEqual(e.srs.due().map((x) => x.id), ["a", "b"]); assert.equal(e.srs.due(1).length, 1);
});
t("score.band tables", () => {
  const e = mk();
  assert.equal(e.score.band("reading", 40, 40), 9); assert.equal(e.score.band("reading", 30, 40), 7);
  assert.equal(e.score.band("listening", 30, 40), 7); assert.equal(e.score.band("listening", 32, 40), 7.5);
  assert.equal(e.score.band("reading", 23, 40), 6); assert.equal(e.score.band("reading", 0, 40), 0);
  assert.equal(e.score.band("reading", 15, 20), 7);               // 15/20 → 30/40
  assert.equal(e.score.band("writing", [6, 6.5, 6, 6]), 6); assert.equal(e.score.band("speaking", [7, 6.5, 6.5, 7]), 7);
  assert.equal(e.score.overall([6.5, 6.5, 6, 6]), 6.5); assert.equal(e.score.overall([6.5, 6, 6, 6]), 6);
});
t("score.writingTest: Task 2 counts twice, rounded to 0.5 like the web", () => {
  const e = mk();
  assert.equal(e.score.writingTest(6, 7), 6.5);                  // 20/3 = 6.67
  assert.equal(e.score.writingTest(6, 6.5), 6.5);                // 19/3 = 6.33 → 6.5
  assert.equal(e.score.writingTest(7, 6), 6.5);                  // 19/3 = 6.33 → 6.5
  assert.equal(e.score.writingTest(5.5, 6), 6);                  // 17.5/3 = 5.83 → 6
  assert.equal(e.score.writingTest(6.5, 6.5), 6.5);
});
t("ai.feedback is deterministic per text", async () => {
  const e = mk();
  const a = await e.ai.feedback("writing", "Some essay text here."), b = await e.ai.feedback("writing", "Some essay text here.");
  assert.deepEqual(a, b); assert.ok(a.band >= 4 && a.band <= 8);
  assert.notDeepEqual(a, await e.ai.feedback("writing", "Another essay entirely different."));
});
t("timer ticks, pauses, ends", async () => {
  const e = mk(); const ticks = [];
  await new Promise((res) => { const h = e.timer.start(2, (l) => ticks.push(l), res); });
  assert.deepEqual(ticks, [2, 1, 0]);
});
console.log(n + " tests passed");
