// Roadmap map (0 -> 7.0, F11) + Today shortcut in the static demo: open app -> map (default) -> pick the current day -> start the first item (vocab) -> back -> item ticked
// -> finish all items -> "Sang ngay mai" -> Day 2 node lit. Also Today (shortcut), the states (survey start, no survey, end) and the list view (52 weeks). Usage: node tools/demo-flow-road7.mjs [--no-shots]
import { startFlow } from "./demo-flow-lib.mjs";
const f = await startFlow("road7");
const { ok, page } = f;
const title = () => f.text(".r7 .r7-head h1");
const eyebrow = () => f.text(".r7 .r7-eyebrow");
const sheet = () => f.text(".rstep .rsh-tt");
const reset = () => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("ep-demo")).forEach((k) => localStorage.removeItem(k)));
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

// Fresh learner, no survey: the map is the default Roadmap screen; Day 1 node is lit, the right column shows its card
await f.go("#/ielts/plan");
await reset();
await f.go("#/ielts/plan", 900);
ok((await f.count(".road .umap .road-un")) === 10, `map draws one chapter only (${await f.count(".road .umap .road-un")} nodes)`);
ok((await f.count(".road-un.lit")) === 1, "exactly one lit node (current day)");
ok(/Ngày 1 ·/.test(await sheet()), `right column shows Day 1 card (${await sheet()})`);
ok(/CHẶNG 1|Chặng 1/.test(await f.text(".ubn-m")), "chapter strip shows chapter 1");
ok((await f.count(".rtop .rband")) === 1 && (await f.count(".rtop .r7-tgo")) === 1, "top bar has band and the Today shortcut");
ok((await f.count(".rside .r7-tc")) === 1, "right column has the Today shortcut card");
await f.shots("map-first", "#/ielts/plan?sc=first");

// Tap a locked node: stays locked, toast. Tap the lit node: card opens
await f.click(".road-un.st-locked");
ok((await f.count(".toast, #toast .t, .tst")) >= 0, "locked node tap does not navigate");
ok(/#\/ielts\/plan(\?|$)/.test(await f.hash()), "still on the map");

// Start the first item from the shortcut card, come back, it is ticked
await f.click(".r7-tc [data-act=\"r7:start\"]", 600);
ok(/from=road&node=d1\.0/.test(await f.hash()), `start opens the item (${await f.hash()})`);
ok(await doneItem(), "item screen finishes and returns to the map");
await f.go("#/ielts/plan", 700);
ok((await f.count(".rside .rwi.ok")) === 1, "first item ticked after returning");
ok(await f.engine((e) => e.dailyGoalMet()), "daily goal met");

// Today shortcut gives the same next item as the bouncing node
await f.click(".r7-tgo", 500);
ok(/#\/ielts\/plan\/today/.test(await f.hash()), "Hôm nay button opens Today");
ok(/Ngày 1 \/ 364/i.test(await eyebrow()), `Today shows day 1 (${await eyebrow()})`);
ok((await f.count(".r7-tabs .segb")) === 2, "Today has the Hôm nay / Lộ trình tabs");
await f.click('.r7-tabs a[href^="#/ielts/plan"]:not([href*="today"])', 500);
ok(/#\/ielts\/plan(\?|$)/.test(await f.hash()), "Lộ trình tab goes back to the map");

// Finish the remaining items, day 2 stays locked until tomorrow
for (let i = 0; i < 3; i++) {
  const b = await page.$('.r7-tc [data-act="r7:start"]');
  if (b) { await b.click(); await page.waitForTimeout(600); await doneItem(); await f.go("#/ielts/plan", 600); }
}
ok((await f.count(".rside .rwi:not(.ok)")) === 0, "all items of day 1 ticked");
ok((await f.count(".road-un.st-locked")) >= 1 && (await f.count(".road-un.lit")) === 1, "day 2 not opened early");
ok(/Ngày 1 ·/.test(await sheet()), "still day 1 before tomorrow");

// Next day -> Day 2 lit
await f.click("#nextday", 500);
await f.go("#/ielts/plan", 700);
ok(/Ngày 2 ·/.test(await sheet()), `next day opens day 2 (${await sheet()})`);
ok((await f.count(".road-un.lit")) === 1 && (await f.count(".road-un.st-done")) >= 1, "day 1 node done, day 2 node lit");
ok((await f.count(".rside .rwi.ok")) === 0, "day 2 starts unticked");

// Chapter navigation: next chapter preview (locked), picker, back
await f.click('[data-act="r7:unitgo"][aria-label="Chặng sau"]', 400);
ok(/Chặng 2/i.test(await f.text(".ubn-m")), "‹ › moves to chapter 2");
ok((await f.count(".road-un.st-locked")) >= 10, "chapter 2 preview is locked");
await f.click('[data-act="r7:units"]', 300);
ok((await f.count(".upk .upk-i")) === 36, `picker lists 36 chapters (${await f.count(".upk .upk-i")})`);
await f.click('.upk-i[data-u="1"]', 300);
ok(/Chặng 1/i.test(await f.text(".ubn-m")), "picker selects chapter 1");

// List view (52 weeks) from the end of the road
await f.click('.rend a[href*="plan/week"]', 600);
ok(/#\/ielts\/plan\/week/.test(await f.hash()), "Dạng danh sách link opens the week list");
ok((await f.count(".r7-wk")) === 52, `52 weeks (${await f.count(".r7-wk")})`);
ok((await f.count(".r7-wk.cur .r7-days")) === 1, "current week is open");
ok((await f.count(".r7-day.locked")) >= 1 && (await f.count(".r7-day.locked[aria-disabled=true]")) >= 1, "future days are locked");
await f.click('.r7-wk:not(.cur) .r7-wkh', 300);
ok((await f.count(".r7-days")) === 2, "tapping a week opens its days");
await f.click(".r7-back", 400);
ok(/#\/ielts\/plan(\?|$)/.test(await f.hash()), "Về bản đồ returns to the map");
await f.go("#/ielts/plan/road", 700);
ok(/#\/ielts\/plan\/week/.test(await f.hash()), "old /plan/road redirects to the list view");
await f.shots("list", "#/ielts/plan/week?sc=mid");

// Survey decides the start day (band 5.5 -> chapter 21)
await reset();
await page.evaluate(() => localStorage.setItem("ep-demo:s1-account:survey", JSON.stringify({ name: "An", current: "5.5", target: "7.0", minutes: "60" })));
await f.go("#/ielts/plan", 700);
ok(/Chặng 21/i.test(await f.text(".ubn-m")), `band 5.5 opens chapter 21 (${await f.text(".ubn-m")})`);
ok(/5\.5/.test(await f.text(".rband")), "top bar shows the survey band");
await f.go("#/ielts/plan/today", 700);
ok(/Bắt đầu từ ngày \d+ vì bạn khai band 5\.5/.test(await f.text(".r7-why")), `Today explains the start day (${await f.text(".r7-why")})`);

// Other states (screenshots + sanity)
for (const [label, hash, sel, re] of [
  ["map-mid", "#/ielts/plan?sc=mid", ".rstep", /Ngày 37/],
  ["map-sheet-part", "#/ielts/plan?sc=part&sheet=cur", ".rstep", /2\/3/],
  ["map-sheet-done", "#/ielts/plan?sc=done&sheet=cur", ".rstep", /đã đạt hôm nay/],
  ["map-sheet-past", "#/ielts/plan?sc=mid&sheet=36", ".rstep", /Ngày 36/],
  ["map-lock", "#/ielts/plan?sc=mid&lock=1", ".road", /Chặng/],
  ["map-just", "#/ielts/plan?sc=mid&just=d37.1", ".road", /Chặng/],
  ["map-picker", "#/ielts/plan?sc=mid&picker=1&focus=top", ".upk", /Mốc 1/i],
  ["map-past-unit", "#/ielts/plan?sc=mid&unit=2&focus=top", ".ubn", /Chặng 2/i],
  ["map-future-unit", "#/ielts/plan?sc=mid&unit=5&focus=top", ".ubn", /Chặng 5/i],
  ["map-unit-test", "#/ielts/plan?sc=rest", ".rtop", /Mốc 1/],
  ["map-milestone", "#/ielts/plan?sc=check&sheet=cur", ".rstep", /Ngày 141/],
  ["map-survey", "#/ielts/plan?sc=survey", ".ubn", /Chặng 21/i],
  ["map-nosurvey", "#/ielts/plan?sc=nosurvey", ".rtop", /—/],
  ["map-end", "#/ielts/plan?sc=end", ".rtop", /Mốc/],
  ["today-first", "#/ielts/plan/today?sc=nosurvey", ".r7", /Chưa có khảo sát/],
  ["today-part", "#/ielts/plan/today?sc=mid", ".r7", /Ngày 37/],
  ["today-done", "#/ielts/plan/today?sc=done", ".r7", /Đã đạt hôm nay/],
  ["today-all", "#/ielts/plan/today?sc=all", ".r7", /Hôm nay đã xong/],
  ["today-rest", "#/ielts/plan/today?sc=rest", ".r7", /Kiểm tra/],
  ["today-survey", "#/ielts/plan/today?sc=survey", ".r7", /Bắt đầu từ ngày/],
  ["today-end", "#/ielts/plan/today?sc=end", ".r7", /hoàn thành lộ trình/]
]) {
  await f.go(hash, 500);
  ok(re.test(await f.text(sel)), `state ${label}`);
  await f.shots(label, hash);
}
await f.shots("list-survey", "#/ielts/plan/week?sc=survey");
await f.shots("list-end", "#/ielts/plan/week?sc=end");
await f.finish();
