// Survey + Settings flow in the static demo: the survey answers decide the road's start chapter, the minutes per day decide the daily goal.
// Usage: node tools/demo-flow-account.mjs [--no-shots]
import { startFlow } from "./demo-flow-lib.mjs";
const f = await startFlow("account");
const { ok, page } = f;
const ring = () => page.evaluate(() => { const e = document.querySelector(".goalring"); return e ? e.getAttribute("title") : ""; });

// Finish the survey (answers prefilled with ?s=demo: current band 6.0, target 7.0, 120 min/day)
await f.go("#/onboarding/10?s=demo");
await f.shots("survey-last", "#/onboarding/10?s=demo");
await f.go("#/onboarding/10?s=demo");
await f.click('[data-act="s1:obnext"]', 600);
ok(/onboarding\/ready/.test(await f.hash()), `finishing the survey opens the ready screen: ${(await f.hash()).slice(0, 40)}`);
ok(/Band 7\.0/.test(await f.text(".s5-hero")), "ready screen uses the survey target band");
ok(/An/.test(await f.text(".s5-hero")), "ready screen uses the survey name");

// Survey band 6.0 → road starts at chapter 29 (after Mốc 2)
await f.go("#/ielts/plan?s=live");
ok(/Chặng 29\//.test(await f.text(".rtop .rms-t")), `road starts at chapter 29 (${await f.text(".rtop .rms-t")})`);
ok(/6\.0/.test(await f.text(".rband")), "predicted band = survey band");
const g120 = await ring();
ok(/\/40 XP/.test(g120), `120 min/day → daily goal 40 XP (${g120})`);

// Settings: 30 minutes per day → goal 10 XP
await f.go("#/settings", 700);
await page.fill('[data-s1in="dr:minutes"]', "30");
await page.waitForTimeout(150);
await f.click('[data-act="s1:savesettings"]', 500);
await f.go("#/ielts/plan?s=live");
const g30 = await ring();
ok(/\/10 XP/.test(g30), `30 min/day → daily goal 10 XP (${g30})`);
// A value outside 15–240 is refused and the goal stays
await f.go("#/settings", 700);
await page.fill('[data-s1in="dr:minutes"]', "5");
await page.waitForTimeout(150);
await f.click('[data-act="s1:savesettings"]', 400);
ok((await f.count(".inp.bad")) >= 1, "minutes below 15 shows an error");
await f.go("#/ielts/plan?s=live");
ok(/\/10 XP/.test(await ring()), "invalid value did not change the goal");
await f.shots("settings", "#/settings");
await f.finish();
