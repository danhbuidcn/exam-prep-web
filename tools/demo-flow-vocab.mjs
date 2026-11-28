// Vocabulary flow in the static demo: Road → learn a real word group → items tick → next day → spaced review → library search.
// Usage: node tools/demo-flow-vocab.mjs [--no-shots]
import { startFlow } from "./demo-flow-lib.mjs";
const f = await startFlow("vocab");
const { ok } = f;

await f.go("#/ielts/plan?s=live");
ok((await f.count(".road-un.lit")) === 1, "road has one lit step for a new learner");
const xp0 = await f.engine((e) => e.xpTotal());

// Road → "Học nhóm từ" item (b1m1) → real group session
await f.click(".road-un.lit");
await f.click('[data-act="r:start"][data-id="b1m1"]', 800);
ok(/#\/ielts\/vocab\/g\//.test(await f.hash()), `item opens a real group: ${(await f.hash()).slice(0, 60)}`);
const done = await f.walk({ until: /step=done/, next: ".s3v-foot .btn.pri:not([disabled])", opt: ".s3v-opts .s3v-o:not([aria-disabled])", type: "#f-ans:not([disabled])", typeBtn: '[data-act="s3v:gcheck"]' });
ok(done, "walked the whole group to the done screen");
ok(/\+25 XP/.test(await f.text(".s3v-done")), "done screen shows +25 XP");
const doneHash = await f.hash();
await f.shots("group-done", doneHash);
await f.go(doneHash, 400);

await f.click('[data-act="r:finish"]', 600);
ok(/#\/ielts\/plan/.test(await f.hash()), "finish returns to the road");
ok(await f.engine((e) => e.progress.isDone("road", "b1m1")), "road item b1m1 is ticked in the engine");
const xp1 = await f.engine((e) => e.xpTotal());
ok(xp1 === xp0 + 25 + 0 || xp1 > xp0, `XP grew ${xp0} → ${xp1}`);
ok((await f.engine((e) => e.srs.count())) >= 6, "group words entered the review schedule");
ok(/Đạt hôm nay/.test(await f.text(".rtoday")), "today goal reached after one item");

// Next day → words due → review session
await f.click("#nextday", 400);
await f.go("#/ielts/vocab/review?kind=review", 800);
ok((await f.count(".s3v-qc")) === 1, "review shows a context card");
const n0 = await f.engine((e) => e.srs.due().length);
const rv = await f.walk({ until: /step=result/, next: ".s3v-foot .btn.pri:not([disabled])", opt: ".s3v-opts .s3v-o:not([aria-disabled])" });
ok(rv, `review session reached the result (${n0} due)`);
ok(/Xong \d+ thẻ ôn/.test(await f.text(".s3v-done")), "result summary shown");
await f.shots("review-result", "#/ielts/vocab/review?kind=review&step=result");

// Library: search over the whole dictionary
await f.go("#/ielts/vocab?tab=lib&q=wedding", 800);
ok((await f.count(".s3v-lw")) >= 1, "library search finds 'wedding'");
await f.shots("library", "#/ielts/vocab?tab=lib");
await f.go("#/ielts/vocab", 700);
ok((await f.count(".s3v-gc")) > 0, "home lists real groups");
await f.shots("home", "#/ielts/vocab");
await f.finish();
