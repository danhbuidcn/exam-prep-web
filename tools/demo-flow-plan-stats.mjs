// Overview + Stats flow in the static demo: numbers come from engine progress (no fixed sample numbers).
// Empty state → finish a vocab group and a grammar lesson → overview, stats and notifications change.
// Usage: node tools/demo-flow-plan-stats.mjs [--no-shots]
import { startFlow } from "./demo-flow-lib.mjs";
const f = await startFlow("plan-stats");
const { ok, page } = f;

await f.go("#/ielts/stats");
ok(/Chưa có bài nào|Chưa có bài chấm/.test(await f.text(".s5-stats")), "stats show empty states for a new learner");
await f.go("#/ielts/dashboard");
ok(/0\/5 xong/.test(await f.text(".s5-plan")), "overview plan card starts at 0/5");
await f.shots("overview-empty", "#/ielts/dashboard");

// Do real work: vocab group (+25 XP) and a grammar lesson (+XP) through the same engine calls the screens make
await page.evaluate(() => {
  EP.engine.progress.done("vocab_group", "a2-family-wedding-and-marriage", { score: 80, xp: 25 });
  EP.engine.srs.schedule("wedding:noun", true); EP.engine.srs.schedule("couple:noun", false); EP.engine.srs.schedule("marry:verb", true);
  EP.engine.progress.done("grammar_lesson", "a1a2/to-be/1", { score: 90, xp: 23 });
  EP.engine.progress.done("road", "b1m1", { xp: 0 });
});
await f.go("#/ielts/dashboard");
ok(/1\/5 xong/.test(await f.text(".s5-plan")), "overview plan card shows 1/5 after one road item");
ok(/Hôm nay đã đạt/.test(await f.text(".s5-greet")), "overview greeting shows today reached");
ok(/3 từ|2 từ|Ôn \d+ từ|\d+ từ đến hạn/.test(await f.text(".s5-plan")), "due words count comes from the review schedule");
await f.shots("overview", "#/ielts/dashboard");

await f.go("#/ielts/stats");
const st = await f.text(".s5-stats");
ok(/Học nhóm từ/.test(st) && /Ngữ pháp/.test(st), "stats list the work done by kind");
ok(/25 XP/.test(st) && /23 XP/.test(st), "stats XP per kind match the engine");
ok(/Đã học\s*3|3\s*Đã học/.test(st) || /3 từ/.test(st), "vocab block counts reviewed words");
ok(await f.engine((e) => e.xpTotal()) === 860 + 25 + 23, "engine total XP = base + earned");
await f.shots("stats", "#/ielts/stats");
await f.go("#/ielts/stats?r=week");
ok((await f.count(".s5-wk li.on")) >= 1, "week strip marks today as active");

await f.go("#/ielts/dashboard/notifications");
ok(/Xong: Học nhóm từ/.test(await f.text(".s5-narrow")), "notifications are built from finished work");
// Next day: streak keeps (6 base days + yesterday)
await f.click("#nextday", 400);
await f.go("#/ielts/dashboard");
ok(/7 ngày/.test(await f.text(".s5-greet")), `streak after next day: ${(await f.text(".s5-greet")).slice(0, 80)}`);
await f.finish();
