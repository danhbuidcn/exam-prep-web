// Learning road flow in the static demo: survey band decides the start chapter → finish items in order → the step opens the next one
// → next day keeps the streak. Usage: node tools/demo-flow-road.mjs [--no-shots]
import { startFlow } from "./demo-flow-lib.mjs";
const f = await startFlow("road");
const { ok, page } = f;
const unitText = () => f.text(".rtop .rms-t");

// New learner: no survey → chapter 1 with the placement item
await f.go("#/ielts/plan?s=live");
ok(/Chặng 1\//.test(await unitText()), `new learner starts at chapter 1 (${await unitText()})`);
ok((await f.count('[data-act="r:skip"]')) + (await f.count('[data-id="diag"]')) > 0, "placement item is offered");
await f.shots("new", "#/ielts/plan?s=live");

// Survey answer decides the tier: self-reported band 5.5 → chapter 21 (Định dạng)
await page.evaluate(() => localStorage.setItem("ep-demo:s1-account:survey", JSON.stringify({ name: "An", current: "5.5", target: "7.0", minutes: "60" })));
await f.go("#/ielts/plan?s=live");
ok(/Chặng 21\//.test(await unitText()), `band 5.5 starts at chapter 21 (${await unitText()})`);
ok(/5\.5/.test(await f.text(".rband")), "predicted band shows the survey band");
await page.evaluate(() => localStorage.setItem("ep-demo:s1-account:survey", JSON.stringify({ name: "An", current: "4.5", target: "7.0", minutes: "60" })));
await f.go("#/ielts/plan?s=live");
ok(/Chặng 7\//.test(await unitText()), `band 4.5 starts at chapter 7 (${await unitText()})`);

// Finish the items of the lit step in order (items without a real screen use the short screen: submit → result → finish)
const streak0 = await f.engine((e) => e.streak());
await f.click(".road-un.lit");
let n = 0;
for (let i = 0; i < 8; i++) {
  const id = await page.evaluate(() => { const b = document.querySelector('.rwi:not(.ok) [data-act="r:start"]'); return b ? b.dataset.id : null; });
  if (!id) break;
  await page.evaluate((x) => EP.engine.progress.done("road", x, { xp: 5 }), id);   // same call as r:finish
  n++; await f.go("#/ielts/plan?s=live", 400); await f.click(".road-un.lit", 200);
}
ok(n >= 3, `finished ${n} items of the step`);
await f.go("#/ielts/plan?s=live", 600);
const cur = await f.text(".rtop .rms-t");
ok((await f.count(".road-un.st-done")) >= 1, "finished step is marked done, the next step is lit");
ok(await f.engine((e) => e.dailyGoalMet()), "daily goal met after finishing items");
ok((await f.engine((e) => e.streak())) >= streak0, "streak did not drop");
await f.shots("progress", "#/ielts/plan?s=live");

// Next day: goal resets, streak holds if today is done yesterday
await f.click("#nextday", 400);
await f.go("#/ielts/plan?s=live", 600);
ok(!(await f.engine((e) => e.dailyGoalMet())), "new day: daily goal not met yet");
ok(/Hôm nay/.test(await f.text(".rtoday")), "road shows 'today' hint");
await f.finish();
