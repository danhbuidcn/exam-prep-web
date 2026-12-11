// Browser test + screenshots of the road map (Q20b, F11), "Hôm nay" (shortcut) and the list view (Q11, 0 → 7.0 road by day) against a running app (web on $BASE + local Supabase).
// Creates a throwaway user: map with day 1 lit → start button carries from=road&node → Hôm nay → required item done → a later date lights day 2 → unit strip, picker, locked preview
// → list view + old addresses redirect → survey band 5.5 starts the road at day 202. Screenshots at 390 / 768 / 1440 × light / dark.
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (export from apps/web/.env.local). Exit code 1 on any failed check, horizontal overflow or console error.
// Usage: node tools/road7-e2e.mjs [--base http://localhost:3002] [--out docs/reviews/2026-11-29-road-map] [--no-shots]
import { DEVICES, THEMES, startRun } from "./browser-e2e-kit.mjs";

const run = startRun({ name: "road7-e2e", out: "docs/reviews/2026-11-29-road-map" });
const { ok, rest, api, base, overflow, shot } = run;
const open = (device, theme) => run.open(device, theme);
const interactive = (page, selector) =>
  page.waitForFunction((sel) => Object.keys(document.querySelector(sel) ?? {}).some((k) => k.startsWith("__reactProps")), selector, { timeout: 30000 });
const goto = async (page, p, testid) => {
  await page.goto(`${base}${p}`);
  await page.waitForSelector(`[data-testid=${testid}]`, { timeout: 60000 });
};

await run.createUser("Road Tester");
await run.launch();

async function walk() {
  {
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-map");
    ok((await page.locator(".road-un").count()) === 10, "the map draws one unit (10 nodes)");
    ok((await page.locator(".road-un.lit").count()) === 1 && (await page.locator("[data-testid=day-1]").getAttribute("data-state")) === "current", "day 1 is the lit node");
    ok((await page.locator("[data-testid=day-2]").getAttribute("data-state")) === "locked", "day 2 is locked");
    ok((await page.locator("[data-testid=unit-banner]").innerText()).toLowerCase().includes("chặng 1"), "unit strip shows unit 1");
    ok((await page.locator("[data-testid=map-card]").innerText()).includes("Bước 1 ·"), "right column shows the card of day 1");
    ok((await page.locator("[data-testid=map-today]").count()) === 1, "right column has the Today shortcut card");
    const go = await page.locator("[data-testid=map-today-go]").getAttribute("href");
    ok(/from=road&node=d1i1/.test(go ?? ""), `the shortcut starts the item with from=road&node (${go})`);
    await page.locator("[data-testid=map-today-go]").click();
    await page.waitForURL((u) => u.searchParams.get("node") === "d1i1", { timeout: 60000 });
    ok(true, "Bắt đầu opens the item screen");
    await context.close();
  }

  {
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan/today", "day-today");
    ok((await page.locator("[data-testid=day-eyebrow]").textContent()).includes("Bước 1 / 364"), "Hôm nay opens day 1 of 364");
    const count = await page.locator("[data-testid=day-item]").count();
    ok(count >= 1 && count <= 3, `day 1 lists ${count} items (1–3)`);
    ok((await page.locator("[data-testid=day-why]").innerText()).includes("Chưa có khảo sát"), "no survey → starts at day 1 with a survey link");
    ok((await page.locator("[data-testid=day-go]").innerText()).trim() === "Bắt đầu", "one big Bắt đầu button");
    ok(/node=d1i1/.test((await page.locator("[data-testid=day-go]").getAttribute("href")) ?? ""), "Bắt đầu links to the first item");
    await page.locator("[data-testid=day-tabs] >> text=Lộ trình").click();
    await page.waitForSelector("[data-testid=day-map]");
    ok(new URL(page.url()).pathname === "/ielts/plan", "the Lộ trình tab leads to the map");
    await page.locator("[data-testid=map-today-link]").click();
    await page.waitForSelector("[data-testid=day-today]");
    ok(new URL(page.url()).pathname === "/ielts/plan/today", "the Hôm nay button on the map leads to Today");
    await context.close();
  }

  {
    const today = await api("GET", "/ielts/road/today");
    for (const item of today.items.filter((i) => i.required)) await api("POST", `/ielts/road/items/${item.key}/done`);
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-map");
    ok((await page.locator(".rtoday").innerText()).includes("Đạt hôm nay"), "required item done → goal met today");
    ok((await page.locator("[data-testid=day-2]").getAttribute("data-state")) === "current", "learn ahead: day 2 opens at once on the same date");
    await goto(page, "/ielts/plan/today", "day-today");
    ok((await page.locator("[data-testid=day-eyebrow]").textContent()).includes("Bước 2 /"), "learn ahead: Today moves to day 2 on the same date");
    await context.close();
    await rest(`/rest/v1/road_item_progress?user_id=eq.${run.userId}`, { method: "PATCH", body: JSON.stringify({ done_at: new Date(Date.now() - 36 * 3600e3).toISOString() }) });
    const next = await open("desktop", "light");
    await goto(next.page, "/ielts/plan", "day-map");
    ok((await next.page.locator("[data-testid=day-1]").getAttribute("data-state")) === "done" && (await next.page.locator("[data-testid=day-2]").getAttribute("data-state")) === "current", "a later date: day 1 done, day 2 lit");
    ok((await next.page.locator("[data-testid=map-card]").innerText()).includes("Bước 2 ·"), "the card follows the new current day");
    await goto(next.page, "/ielts/plan/today", "day-today");
    ok((await next.page.locator("[data-testid=day-eyebrow]").textContent()).includes("Bước 2 /"), "Today opens day 2");
    await next.context.close();
  }

  {
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-map");
    await interactive(page, "[data-testid=unit-banner]");
    await page.getByRole("button", { name: "Chặng sau" }).click();
    await page.waitForSelector("[data-testid=day-11]", { timeout: 30000 });
    ok((await page.locator(".road-un.st-locked").count()) >= 10, "unit 2 preview is all locked");
    ok((await page.locator("[data-testid=map-card]").innerText()).includes("Bước 2 ·"), "the card still follows the current day");
    await page.locator("[data-testid=unit-banner]").click();
    ok((await page.locator(".upk-i").count()) === 36, "the picker lists 36 units");
    await page.locator('.upk-i[data-unit="1"]').click();
    await page.waitForSelector("[data-testid=day-2]");
    await context.close();
    const phone = await open("mobile", "light");
    await goto(phone.page, "/ielts/plan", "day-map");
    await interactive(phone.page, "[data-testid=day-1]");
    await phone.page.locator("[data-testid=day-1]").click();
    await phone.page.waitForSelector(".upop");
    ok((await phone.page.locator(".upop").innerText()).includes("Bước 1 ·"), "phone: a done node opens its card under the node");
    await phone.page.locator(".upop").getByRole("button", { name: "Đóng" }).click();
    ok((await phone.page.locator(".upop").count()) === 0, "phone: the card closes");
    await phone.context.close();
  }

  {
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan/week", "day-road");
    ok((await page.locator("[data-testid=day-week-row]").count()) === 52, "Dạng danh sách lists 52 weeks");
    const states = await page.locator("[data-testid=day-row]").evaluateAll((els) => els.map((e) => e.getAttribute("data-state")));
    ok(states[0] === "done" && states[1] === "current" && states.slice(2).every((s) => s === "locked"), `week 1: done, current, then locked (${states.join(",")})`);
    await page.locator("[data-testid=day-road-back]").click();
    await page.waitForSelector("[data-testid=day-map]");
    ok(new URL(page.url()).pathname === "/ielts/plan", "Về bản đồ leads back to the map");
    await page.goto(`${base}/ielts/plan/road`);
    await page.waitForSelector("[data-testid=day-road]");
    ok(new URL(page.url()).pathname === "/ielts/plan/week", "/ielts/plan/road redirects to the list view");
    await page.goto(`${base}/ielts/plan/map`);
    await page.waitForSelector("[data-testid=day-map]");
    ok(new URL(page.url()).pathname === "/ielts/plan", "/ielts/plan/map redirects to the map");
    await context.close();
  }

  {
    await run.patchProfile("ielts_profiles", { current_band: 5.5, road_start_day: null });
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-map");
    ok((await page.locator("[data-testid=unit-banner]").innerText()).toLowerCase().includes("chặng 21"), "survey band 5.5 opens unit 21");
    ok((await page.locator("[data-testid=map-card]").innerText()).includes("Bước 202 ·"), "the card is day 202");
    ok((await page.locator(".rband").innerText()).includes("5.5"), "the top bar shows the survey band");
    await goto(page, "/ielts/plan/today", "day-today");
    ok((await page.locator("[data-testid=day-eyebrow]").textContent()).includes("Bước 202 /"), "Today starts at day 202");
    ok((await page.locator("[data-testid=day-why]").innerText()).includes("bước 202"), "one line says why");
    await goto(page, "/ielts/plan/week", "day-road");
    ok((await page.locator("[data-testid=day-skipped]").innerText()).includes("1–201"), "the list notes the skipped days");
    await context.close();
  }

  for (const device of Object.keys(DEVICES)) {
    for (const theme of THEMES) {
      const { context, page } = await open(device, theme);
      for (const [name, p, id] of [["map", "/ielts/plan", "day-map"], ["today", "/ielts/plan/today", "day-today"], ["list", "/ielts/plan/week", "day-road"]]) {
        await goto(page, p, id);
        ok((await overflow(page)) <= 0, `no horizontal overflow: ${name} ${device} ${theme}`);
        await shot(page, `${name}-${device}-${theme}`);
      }
      await context.close();
    }
  }
}

await walk().then(() => run.finish(), run.finish);
