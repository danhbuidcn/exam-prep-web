// Grammar flow in the static demo: Road → real lesson → practice with real answers → result → road tick → gap check.
// Usage: node tools/demo-flow-grammar.mjs [--no-shots]
import { startFlow } from "./demo-flow-lib.mjs";
const f = await startFlow("grammar");
const { ok, page } = f;

await f.go("#/ielts/plan?s=live");
await f.click(".road-un.lit");
await f.click('[data-act="r:start"][data-id="b1m2"]', 900);
ok(/#\/ielts\/grammar\/a1a2\/to-be\/1/.test(await f.hash()), `grammar item opens the first real lesson: ${(await f.hash()).slice(0, 60)}`);
ok((await f.count(".s3g-md-h")) >= 2, "lesson body renders sections from content");
const lessonHash = await f.hash();
await f.shots("lesson", lessonHash.replace(/&?from=road&node=b1m2/, "").replace("?", "?x=1&"));
await f.go(lessonHash, 700);

await f.click(".s3g-prac a.btn.pri", 500);
ok(/practice/.test(await f.hash()), "practice screen opened");
// Answer every question correctly using the lesson data (checks the grading of typed answers too)
let wrongFeedback = 0, shotDone = false;
for (let i = 0; i < 40; i++) {
  if (i === 2 && !shotDone) { shotDone = true; const h = await f.hash(); await f.shots("practice", h.replace(/&?from=road&node=b1m2/, "")); await f.go(h, 500); }
  const st = await page.evaluate(() => {
    const m = /grammar\/([^/]+)\/([^/]+)\/([^/?]+)/.exec(location.hash); if (!m) return null;
    const t = REAL.grammar.find((x) => x.code === m[1]).topics.find((x) => x.slug === m[2]).lessons.find((x) => x.slug === m[3]);
    const lab = document.querySelector(".ex-cnt"); const cur = lab ? +/(\d+)\//.exec(lab.textContent)[1] : 0;
    return { ex: t.exercises[cur - 1] || null, n: t.exercises.length, cur };
  });
  if (!st || !st.ex) break;
  if (st.ex.type === "recognition") await page.click(`.s3g-rq .opt:nth-child(${"ABCD".indexOf(st.ex.answers[0]) + 1})`);
  else { await page.fill("#f-rga", st.ex.answers[0]); await page.click('[data-act="s3g:rgcheck"]'); }
  await page.waitForTimeout(60);
  if (await page.$(".s3g-fb.bad")) wrongFeedback++;
  const nx = await page.$('[data-act="s3g:rgnext"]:not([disabled]), [data-act="s3g:rgfin"]:not([disabled])');
  const fin = (await nx.getAttribute("data-act")) === "s3g:rgfin";
  await nx.click(); await page.waitForTimeout(80);
  if (fin) break;
}
ok(wrongFeedback === 0, `all real answers graded correct (${wrongFeedback} marked wrong)`);
ok(/100% Chính xác/.test(await f.text(".s3g-sum")), "result shows 100%");
const xp0 = await f.engine((e) => e.xpTotal());
const resHash = await f.hash();
await f.shots("result", resHash);
await f.go(resHash, 500);
await f.click('[data-act="r:finish"]', 700);
ok(/#\/ielts\/plan/.test(await f.hash()), "finish returns to the road");
ok(await f.engine((e) => e.progress.isDone("road", "b1m2")), "road item b1m2 ticked");
ok(await f.engine((e) => e.progress.list("grammar_lesson").length === 1), "lesson recorded in progress");
ok(xp0 >= 860 + 20, `XP counted (${xp0})`);

// Gap check: one question per topic
await f.go("#/ielts/grammar/check/run", 700);
const chk = await f.walk({ until: /check\/result/, next: '[data-act="s3g:rcnext"]:not([disabled]), [data-act="s3g:rcfin"]:not([disabled])', opt: ".s3g-rq .opt:not([aria-disabled])" });
ok(chk, "gap check reached the map");
ok(/chủ điểm vững/.test(await f.text(".s3g-sum")), "map summary shown");
await f.shots("check-map", "#/ielts/grammar/check/result");
await f.go("#/ielts/grammar", 700);
ok((await f.count(".s3g-topic")) >= 10, "home lists real topics");
await f.shots("home", "#/ielts/grammar");
await f.finish();
