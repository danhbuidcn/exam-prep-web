// Today + Roadmap (0 -> 7.0) in the static demo: open app -> Today -> start the first item (vocab) -> back -> item ticked -> finish all items
// -> "Sang ngay mai" -> Day 2. Also the states (survey start, no survey, end) and the Roadmap list. Usage: node tools/demo-flow-road7.mjs [--no-shots]
import { startFlow } from "./demo-flow-lib.mjs";
const f = await startFlow("road7");
const { ok, page } = f;
const title = () => f.text(".r7 .r7-head h1");
const eyebrow = () => f.text(".r7 .r7-eyebrow");
const doneItem = async () => { // finish the screen of the open item the way the demo does: r:finish when present, else the short screen
  for (let i = 0; i < 40; i++) {
    const h = await f.hash();
    if (/^#\/ielts\/plan(\?|$)/.test(h)) return true;
    const fin = await page.$('[data-act="r:finish"]');
    if (fin) { await fin.click(); await page.waitForTimeout(300); continue; }
    const sub = await page.$('[data-act="r:submit"]');
    if (sub) { await sub.click(); await page.waitForTimeout(300); continue; }
    // real screens (vocab, grammar...): fall back to the engine call that r:finish makes
    const node = new URLSearchParams(h.split("?")[1] || "").get("node");
    if (node) { await page.evaluate((x) => EP.engine.progress.done("road", x, { xp: 5 }), node); await f.go("#/ielts/plan", 300); return true; }
    return false;
  }
  return false;
};

// Fresh learner, no survey: Day 1, one big Start button, no extra menu
await f.go("#/ielts/plan");
await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("ep-demo")).forEach((k) => localStorage.removeItem(k)));
await f.go("#/ielts/plan", 900);
ok(/ngày 1 \/ 364/i.test(await eyebrow()), `starts at day 1 (${await eyebrow()})`);
ok((await f.count(".r7-list .r7-it")) >= 1 && (await f.count(".r7-list .r7-it")) <= 3, `<= 3 items (${await f.count(".r7-list .r7-it")})`);
ok((await f.count(".r7-go")) === 1, "exactly one big button");
ok(/Chưa có khảo sát/.test(await f.text(".r7-why")), "no-survey line shown");
ok((await f.count(".r7-week .r7-dot")) === 7, "week strip has 7 dots");
ok((await f.count(".r7-wdots .r7-dot")) === 7, "side week has 7 dots");
ok((await f.count(".r7-tiers .r7-tr")) === 4, "side progress lists the 4 tiers");
await f.shots("today-first", "#/ielts/plan?sc=first");

// Start the first item, come back, it is ticked
const t1 = await title();
await f.click(".r7-go", 600);
ok(/from=road&node=d1\.0/.test(await f.hash()), `start opens the item (${await f.hash()})`);
ok(await doneItem(), "item screen finishes and returns to Today");
await f.go("#/ielts/plan", 700);
ok((await f.count(".r7-it.ok")) === 1, "first item ticked after returning");
ok(/Hôm nay đã xong|Đã đạt hôm nay/.test(await f.text(".r7")), "required item done -> day reached");
ok(await f.engine((e) => e.dailyGoalMet()), "daily goal met");

// Finish the remaining items (Làm thêm)
for (let i = 0; i < 3; i++) {
  if (await f.count(".r7-go")) { await f.click(".r7-go", 600); await doneItem(); await f.go("#/ielts/plan", 600); }
}
ok((await f.count(".r7-it.ok")) === (await f.count(".r7-it")), "all items ticked");
ok(/Hôm nay đã xong/.test(await f.text(".r7-done")), "Today finished + streak shown");
ok(/Chuỗi \d+ ngày/.test(await f.text(".r7-done")), "streak line");
ok(await title() === t1, "still the same day before tomorrow (not opened early)");

// Roadmap: weeks list, locked future days
await f.click('.r7-tabs a[href^="#/ielts/plan/road"]', 600);
ok(/\/plan\/road/.test(await f.hash()), "Roadmap tab opens the list");
ok((await f.count(".r7-wk")) === 52, `52 weeks (${await f.count(".r7-wk")})`);
ok((await f.count(".r7-wk.cur .r7-days")) === 1, "current week is open");
ok((await f.count(".r7-day.locked")) >= 1 && (await f.count(".r7-day.locked[aria-disabled=true]")) >= 1, "future days are locked");
await f.click('.r7-wk:not(.cur) .r7-wkh', 300);
ok((await f.count(".r7-days")) === 2, "tapping a week opens its days");
await f.shots("road", "#/ielts/plan/road?sc=mid");

// Next day -> Day 2
await f.click("#nextday", 500);
await f.go("#/ielts/plan", 700);
ok(/ngày 2 \/ 364/i.test(await eyebrow()), `next day opens day 2 (${await eyebrow()})`);
ok((await f.count(".r7-it.ok")) === 0, "day 2 starts unticked");

// Survey decides the start day (band 5.5 -> chapter 21)
await page.evaluate(() => { Object.keys(localStorage).filter((k) => k.startsWith("ep-demo:engine") || k.startsWith("ep-demo:road")).forEach((k) => localStorage.removeItem(k)); localStorage.setItem("ep-demo:s1-account:survey", JSON.stringify({ name: "An", current: "5.5", target: "7.0", minutes: "60" })); });
await f.go("#/ielts/plan", 700);
ok(/Bắt đầu từ ngày \d+ vì bạn khai band 5\.5/.test(await f.text(".r7-why")), `survey line (${await f.text(".r7-why")})`);
ok(!/ngày 1 \//i.test(await eyebrow()), `start day is not 1 (${await eyebrow()})`);

// Other states (screenshots + sanity)
for (const [label, sc, re] of [["part", "mid", /Ngày 37/i], ["done", "done", /Đã đạt hôm nay/], ["all", "all", /Hôm nay đã xong/], ["check", "check", /Kiểm tra/], ["survey", "survey", /Bắt đầu từ ngày/], ["nosurvey", "nosurvey", /Chưa có khảo sát/], ["end", "end", /hoàn thành lộ trình/]]) {
  await f.go(`#/ielts/plan?sc=${sc}`, 500);
  ok(re.test(await f.text(".r7")), `state ${sc}`);
  await f.shots(`today-${label}`, `#/ielts/plan?sc=${sc}`);
}
await f.shots("road-survey", "#/ielts/plan/road?sc=survey");
await f.shots("road-end", "#/ielts/plan/road?sc=end");
await f.finish();
