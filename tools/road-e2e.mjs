// Browser test + screenshots of the learning road (F11) against a running app (web on $BASE + local Supabase).
// A learner skips placement, finishes step 1 from the result screens so step 2 opens, and opens every take screen from the road. The map itself: road7-e2e.mjs.
// Sentence/paragraph writing: road-writing-e2e.mjs. Milestone check: road-milestone-e2e.mjs.
// Needs the env of tools/browser-e2e-kit.mjs. One browser, no parallel runs. Exit code 1 on any failed check, overflow or console error.
// Usage: node tools/road-e2e.mjs [--base http://localhost:3011] [--out docs/reviews/2026-11-20-road-tiers] [--no-shots]
import { startRun } from "./browser-e2e-kit.mjs";

const run = startRun({ name: "road-e2e", out: "docs/reviews/2026-11-20-road-tiers", base: "http://localhost:3011" });
const { ok, api, base, shot } = run;
const open = (device, theme) => run.open(device, theme);

await run.createUser("Road Tester");
await run.launch();

async function walk() {
  await api("POST", "/ielts/road/skip-diagnostic");

  {
    const road = await api("GET", "/ielts/road");
    const keys = road.current.steps[0].items.map((i) => i.id);
    ok(keys.length >= 2, `step 1 has ${keys.length} items`);
    ok(road.current.steps[0].items.every((i) => i.href && i.href.includes("from=road&node=")), "every item of step 1 has a deep link");
    console.log("deep links:", road.current.steps[0].items.map((i) => i.href).join("  "));

    const { context, page } = await open("desktop", "light");
    const check = await api("POST", "/ielts/grammar/check", { restart: true });
    ok(Boolean(check.id), "grammar check created for the result screen");
    let last = "";
    for (const [i, key] of keys.entries()) {
      await page.goto(`${base}/ielts/grammar/check/result?id=${check.id}&from=road&node=${key}`);
      await page.waitForSelector("[data-testid=road-finish] a", { timeout: 15000 });
      await page.waitForFunction(() => !document.querySelector("[data-testid=road-finish]")?.textContent?.includes("…"), null, { timeout: 15000 });
      last = await page.locator("[data-testid=road-finish]").innerText();
      if (i === 0) ok(/Đạt hôm nay/.test(last) && new RegExp(`1/${keys.length} mục`).test(last), `first item: goal of the day + 1/${keys.length} (${last.replace(/\n/g, " | ")})`);
    }
    ok(/Xong Bước 1 · mở Bước 2/.test(last), `last item: step done, next opened (${last.replace(/\n/g, " | ")})`);
    await shot(page, "road-18-result-back-desktop-light");
    await page.click("[data-testid=road-back]");
    await page.waitForURL(/\/ielts\/plan$/);
    await page.waitForSelector("[data-sonner-toast]", { timeout: 30000 });
    ok(/Xong Bước 1/.test(await page.locator("[data-sonner-toast]").first().innerText()), "back on the road: a toast says step 1 is done");
    const after = await api("GET", "/ielts/road");
    ok(after.current.steps[1]?.state === "current" && after.current.steps[0].state === "done", "back on the road: step 1 done, step 2 current");
    ok(after.header.streak === 1, `streak is 1 (${after.header.streak})`);
    await context.close();
  }

  {
    const placeAt = (unit) => run.patchProfile("ielts_profiles", { road_start_unit: unit });
    await placeAt(14);
    const road = await api("GET", "/ielts/road");
    ok(road.current.index === 14, "start unit 14: the road opens on unit 14");
    const formatItems = road.current.steps.flatMap((s) => s.items).filter((i) => i.kind === "reading" || i.kind === "listening");
    ok(formatItems.length > 0 && formatItems.every((i) => i.questionType), `format tier: every Reading/Listening item names its question type (${[...new Set(formatItems.map((i) => i.questionType))].join(", ")})`);
    const { context, page } = await open("desktop", "light");
    const kinds = ["reading", "listening", "writing_t1", "writing_t2", "speaking", "grammar_check", "weekly_check"];
    const seen = new Set();
    for (const unitNo of [14, 29]) {
      if (unitNo !== 14) await placeAt(unitNo);
      for (let guard = 0; guard < 11 && seen.size < kinds.length; guard++) {
        const unit = await api("GET", `/ielts/road/units/${unitNo}`);
        const step = unit.steps.find((s) => s.state === "current");
        if (!step) break;
        for (const item of step.items) {
          if (!kinds.includes(item.kind) || seen.has(item.kind) || !item.href) continue;
          seen.add(item.kind);
          if (item.kind === "speaking") ok(/\/ielts\/speaking\/exam\?mode=quick/.test(item.href), `speaking opens the AI quick round (${item.href})`);
          await page.goto(`${base}${item.href}`);
          await page.waitForLoadState("domcontentloaded");
          const exit = page.locator("header a[aria-label='Lộ trình'], header button[aria-label='Lộ trình']");
          await exit.first().waitFor({ timeout: 15000 }).catch(() => {});
          ok((await exit.count()) > 0, `${item.kind}: exit button is "Lộ trình" (${item.href})`);
        }
        for (const item of step.items.filter((i) => !i.done)) await api("POST", `/ielts/road/items/${item.id}/done`);
      }
    }
    ok(seen.size === kinds.length, `every take screen was opened from the road (missing: ${kinds.filter((k) => !seen.has(k)).join(", ") || "none"})`);
    await context.close();
  }
}

await walk().then(() => run.finish(), run.finish);
