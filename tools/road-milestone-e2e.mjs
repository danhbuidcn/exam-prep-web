// Browser test + screenshots of the road milestone check: trophy, exam-mode test, miss → retry unit, miss again → ideas, pass → next milestone.
// Needs AI_PROVIDER=fake on the app for the writing feedback, and the env of tools/browser-e2e-kit.mjs. One browser, no parallel runs. Exit code 1 on any failed check, overflow or console error.
// Usage: node tools/road-milestone-e2e.mjs [--base http://localhost:3011] [--out docs/reviews/2026-11-20-road-tiers] [--no-shots]
import { DEVICES, THEMES, startRun } from "./browser-e2e-kit.mjs";

const run = startRun({ name: "road-milestone-e2e", out: "docs/reviews/2026-11-20-road-tiers", base: "http://localhost:3011" });
const { ok, rest, api, base, overflow, shot } = run;
const open = (device, theme) => run.open(device, theme);

await run.createUser("Road Tester");
await run.launch();

async function walk() {
  {
    await run.patchProfile("ielts_profiles", { road_start_unit: 12, target_overall: 7 });
    const finishUnit = async (key) => {
      for (let guard = 0; guard < 12; guard++) {
        const unit = await api("GET", `/ielts/road/units/${key}`);
        const step = unit.steps.find((s) => s.state === "current");
        const open = step ? step.items.filter((i) => !i.done && i.kind !== "milestone_check") : [];
        if (!open.length) return;
        for (const item of open) await api("POST", `/ielts/road/items/${item.id}/done`);
      }
    };
    const finishExam = () => rest("/rest/v1/attempts", { method: "POST", body: JSON.stringify({ user_id: run.userId, program: "ielts", mode: "exam", status: "submitted", submitted_at: new Date(Date.now() + 1000).toISOString() }) });
    await finishUnit("12");
    const road = await api("GET", "/ielts/road");
    const trophy = road.current.steps.at(-1);
    ok(trophy.type === "milestone" && trophy.state === "current", "unit 12 done: the trophy is the current step");

    for (const [device] of Object.entries(DEVICES)) {
      for (const theme of THEMES) {
        const tag = `${device}-${theme}`;
        const { context, page } = await open(device, theme);
        await page.goto(`${base}/ielts/plan/milestone/1`);
        await page.waitForSelector("[data-testid=milestone-exam]");
        ok((await page.locator("[data-testid=milestone-exam]").getAttribute("href")) === "/ielts/exam", `${tag}: "Làm đề Chế độ thi" goes to exam mode`);
        ok((await page.locator("[data-testid=milestone-conditions] > li").count()) === 3, `${tag}: the milestone page lists the 3 conditions`);
        ok((await overflow(page)) <= 0, `${tag}: no overflow on the milestone page`);
        await shot(page, `ms-03-truoc-de-thi-${tag}`);
        await context.close();
      }
    }

    await finishExam();
    const grade = async (name, expect) => {
      const { context, page } = await open("desktop", "light");
      await page.goto(`${base}/ielts/plan/milestone/1`);
      await page.locator("[data-testid=milestone-grade]").click();
      await page.waitForSelector(`[data-testid=${expect}]`, { timeout: 30000 });
      ok(true, `graded: ${expect}`);
      await shot(page, `${name}-desktop-light`);
      await page.goto(`${base}/ielts/plan`);
      await page.waitForSelector("[data-sonner-toast]", { timeout: 30000 });
      const toastText = await page.locator("[data-sonner-toast]").first().innerText();
      ok(expect === "milestone-next" ? /Đạt Mốc 1/.test(toastText) : /Chặng Ôn luyện/.test(toastText), `back on the road: the milestone toast shows (${toastText.replace(/\n/g, " | ")})`);
      await context.close();
    };
    await grade("ms-04-chua-dat", "milestone-retry");
    let map = await api("GET", "/ielts/road");
    ok(map.current.key === "m1r1" && map.header.retrying, `the road moved to the retry unit (${map.current.key})`);
    for (const [device] of Object.entries(DEVICES)) {
      for (const theme of THEMES) {
        const tag = `${device}-${theme}`;
        const { context, page } = await open(device, theme);
        await page.goto(`${base}/ielts/plan/milestone/1`);
        await page.waitForSelector("[data-testid=milestone-retry]");
        ok((await overflow(page)) <= 0, `${tag}: no overflow on the missed result`);
        await shot(page, `ms-05-ket-qua-chua-dat-${tag}`);
        await context.close();
      }
    }

    await finishUnit("m1r1");
    await finishExam();
    await grade("ms-09-chua-dat-lan-2", "milestone-suggest");
    await finishUnit("m1r2");
    await run.patchProfile("ielts_profiles", { current_band: 6 });
    const words = await (await rest("/rest/v1/user_words", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(Array.from({ length: 2500 }, (_, i) => ({ user_id: run.userId, custom_text: `e2e-word-${i}`, source: "manual" }))) })).json();
    await rest("/rest/v1/srs_cards", { method: "POST", body: JSON.stringify(words.map((w) => ({ user_id: run.userId, user_word_id: w.id, direction: "recognition", state: "review" }))) });
    await finishExam();
    await grade("ms-10-dat", "milestone-next");
    map = await api("GET", "/ielts/road");
    ok(map.current.key === "13" && map.header.milestone === 2, `passed: the road opens unit 13 of milestone 2 (${map.current.key})`);
    for (const [device] of Object.entries(DEVICES)) {
      for (const theme of THEMES) {
        const { context, page } = await open(device, theme);
        await page.goto(`${base}/ielts/plan/milestone/1`);
        await page.waitForSelector("[data-testid=milestone-next]");
        ok((await overflow(page)) <= 0, `${device}-${theme}: no overflow on the passed result`);
        await shot(page, `ms-11-ket-qua-dat-${device}-${theme}`);
        await context.close();
      }
    }
  }
}

await walk().then(() => run.finish(), run.finish);
