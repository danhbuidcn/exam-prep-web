// Browser test + screenshots of the road map (Q20b, F11), "Hôm nay" (shortcut) and the list view (Q11, 0 → 7.0 road by day) against a running app (web on $BASE + local Supabase).
// Creates a throwaway user: map with day 1 lit → start button carries from=road&node → Hôm nay → required item done → a later date lights day 2 → unit strip, picker, locked preview
// → list view + old addresses redirect → survey band 5.5 starts the road at day 202. Screenshots at 390 / 768 / 1440 × light / dark.
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (export from apps/web/.env.local). Exit code 1 on any failed check, horizontal overflow or console error.
// Usage: node tools/road7-e2e.mjs [--base http://localhost:3002] [--out docs/reviews/2026-11-29-road-map] [--no-shots]
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(import.meta.url);
const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) {
    try { return require(id); } catch { /* try next */ }
  }
  console.error("playwright-core not found: run npm install, or set PW_CORE=/path/to/node_modules/playwright-core");
  process.exit(2);
})();

const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = flag("--base", "http://localhost:3002");
const outDir = flag("--out", "docs/reviews/2026-11-29-road-map");
const shots = !args.includes("--no-shots");
const { NEXT_PUBLIC_SUPABASE_URL: sb, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !anon || !service) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(2);
}
if (shots) mkdirSync(outDir, { recursive: true });

let failures = 0;
const ok = (cond, message) => {
  if (!cond) failures++;
  console.log(`${cond ? "ok  " : "FAIL"} ${message}`);
};
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

const email = `road7-e2e-${randomUUID()}@example.com`;
const password = "road7-e2e-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId) { console.error("could not create user", created); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Road Tester" }) });
const session = await (await fetch(`${sb}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: anon, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })).json();
const api = (method, p) => fetch(`${base}/api/v1${p}`, { method, headers: { Authorization: `Bearer ${session.access_token}` } }).then((r) => r.json());

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const devices = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };

async function open(device, theme) {
  const [width, height] = devices[device];
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (e) => ok(false, `pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) ok(false, `console.error: ${m.text()}`); });
  await page.goto(`${base}/login`);
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
  return { context, page };
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const hydrated = (page) => page.waitForFunction(() => [...document.querySelectorAll("input,textarea")].every((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber"))), null, { timeout: 30000 });
const interactive = (page, selector) => page.waitForFunction((sel) => { const el = document.querySelector(sel); return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps")); }, selector, { timeout: 30000 });
const shot = async (page, name) => {
  if (!shots) return;
  await hydrated(page);
  await page.screenshot({ path: path.join(outDir, `${name}.png`) });
};
const goto = async (page, p, testid) => {
  await page.goto(`${base}${p}`);
  await page.waitForSelector(`[data-testid=${testid}]`, { timeout: 60000 });
};

try {
  // ---- 1. The map is the Roadmap screen: day 1 lit, its card, the Today shortcut ----
  {
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-map");
    ok((await page.locator(".road-un").count()) === 10, "the map draws one unit (10 nodes)");
    ok((await page.locator(".road-un.lit").count()) === 1 && (await page.locator("[data-testid=day-1]").getAttribute("data-state")) === "current", "day 1 is the lit node");
    ok((await page.locator("[data-testid=day-2]").getAttribute("data-state")) === "locked", "day 2 is locked");
    ok((await page.locator("[data-testid=unit-banner]").innerText()).toLowerCase().includes("chặng 1"), "unit strip shows unit 1");
    ok((await page.locator("[data-testid=map-card]").innerText()).includes("Ngày 1 ·"), "right column shows the card of day 1");
    ok((await page.locator("[data-testid=map-today]").count()) === 1, "right column has the Today shortcut card");
    const go = await page.locator("[data-testid=map-today-go]").getAttribute("href");
    ok(/from=road&node=d1i1/.test(go ?? ""), `the shortcut starts the item with from=road&node (${go})`);
    await page.locator("[data-testid=map-today-go]").click();
    await page.waitForURL((u) => u.searchParams.get("node") === "d1i1", { timeout: 60000 });
    ok(true, "Bắt đầu opens the item screen");
    await context.close();
  }

  // ---- 2. Hôm nay (shortcut): same next item as the map ----
  {
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan/today", "day-today");
    ok((await page.locator("[data-testid=day-eyebrow]").textContent()).includes("Ngày 1 / 364"), "Hôm nay opens day 1 of 364");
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

  // ---- 3. Required item done → goal met; the next day waits for a later date ----
  {
    const today = await api("GET", "/ielts/road/today");
    for (const item of today.items.filter((i) => i.required)) await api("POST", `/ielts/road/items/${item.key}/done`);
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-map");
    ok((await page.locator(".rtoday").innerText()).includes("Đạt hôm nay"), "required item done → goal met today");
    ok((await page.locator("[data-testid=day-1]").getAttribute("data-state")) === "current" && (await page.locator("[data-testid=day-2]").getAttribute("data-state")) === "locked", "day 2 stays locked on the same date");
    await goto(page, "/ielts/plan/today", "day-today");
    ok((await page.locator("[data-testid=day-eyebrow]").textContent()).includes("Ngày 1 /"), "Today is still day 1 on the same date");
    await context.close();
    // Pretend the work was done yesterday: day 2 opens.
    await rest(`/rest/v1/road_item_progress?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ done_at: new Date(Date.now() - 36 * 3600e3).toISOString() }) });
    const next = await open("desktop", "light");
    await goto(next.page, "/ielts/plan", "day-map");
    ok((await next.page.locator("[data-testid=day-1]").getAttribute("data-state")) === "done" && (await next.page.locator("[data-testid=day-2]").getAttribute("data-state")) === "current", "a later date: day 1 done, day 2 lit");
    ok((await next.page.locator("[data-testid=map-card]").innerText()).includes("Ngày 2 ·"), "the card follows the new current day");
    await goto(next.page, "/ielts/plan/today", "day-today");
    ok((await next.page.locator("[data-testid=day-eyebrow]").textContent()).includes("Ngày 2 /"), "Today opens day 2");
    await next.context.close();
  }

  // ---- 4. Unit navigation, locked node, popover on a phone ----
  {
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-map");
    await interactive(page, "[data-testid=unit-banner]");
    await page.getByRole("button", { name: "Chặng sau" }).click();
    await page.waitForSelector("[data-testid=day-11]", { timeout: 30000 });
    ok((await page.locator(".road-un.st-locked").count()) >= 10, "unit 2 preview is all locked");
    ok((await page.locator("[data-testid=map-card]").innerText()).includes("Ngày 2 ·"), "the card still follows the current day");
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
    ok((await phone.page.locator(".upop").innerText()).includes("Ngày 1 ·"), "phone: a done node opens its card under the node");
    await phone.page.locator(".upop").getByRole("button", { name: "Đóng" }).click();
    ok((await phone.page.locator(".upop").count()) === 0, "phone: the card closes");
    await phone.context.close();
  }

  // ---- 5. List view, old addresses ----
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

  // ---- 6. Survey band 5.5 → road starts at day 202 (unit 21) ----
  {
    await rest(`/rest/v1/ielts_profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ current_band: 5.5, road_start_day: null }) });
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-map");
    ok((await page.locator("[data-testid=unit-banner]").innerText()).toLowerCase().includes("chặng 21"), "survey band 5.5 opens unit 21");
    ok((await page.locator("[data-testid=map-card]").innerText()).includes("Ngày 202 ·"), "the card is day 202");
    ok((await page.locator(".rband").innerText()).includes("5.5"), "the top bar shows the survey band");
    await goto(page, "/ielts/plan/today", "day-today");
    ok((await page.locator("[data-testid=day-eyebrow]").textContent()).includes("Ngày 202 /"), "Today starts at day 202");
    ok((await page.locator("[data-testid=day-why]").innerText()).includes("ngày 202"), "one line says why");
    await goto(page, "/ielts/plan/week", "day-road");
    ok((await page.locator("[data-testid=day-skipped]").innerText()).includes("1–201"), "the list notes the skipped days");
    await context.close();
  }

  // ---- 7. Screenshots + overflow: 3 sizes x light/dark ----
  for (const device of Object.keys(devices)) {
    for (const theme of ["light", "dark"]) {
      const { context, page } = await open(device, theme);
      for (const [name, p, id] of [["map", "/ielts/plan", "day-map"], ["today", "/ielts/plan/today", "day-today"], ["list", "/ielts/plan/week", "day-road"]]) {
        await goto(page, p, id);
        ok((await overflow(page)) <= 0, `no horizontal overflow: ${name} ${device} ${theme}`);
        await shot(page, `${name}-${device}-${theme}`);
      }
      await context.close();
    }
  }
} catch (e) {
  failures++;
  console.error("FAIL e2e crashed:", e);
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
console.log(failures ? `${failures} check(s) failed` : "all checks passed");
process.exit(failures ? 1 : 0);
