// Browser test + screenshots of "Hôm nay" and "Lộ trình" (Q11, 0 → 7.0 road by day) against a running app (web on $BASE + local Supabase).
// Creates a throwaway user: day 1 → start button carries from=road&node → required item done → "Đã đạt hôm nay" → a later date opens day 2
// → Lộ trình lists the weeks → survey band 5.5 starts the road at day 202. Screenshots at 390 / 768 / 1440 × light / dark.
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (export from apps/web/.env.local). Exit code 1 on any failed check, horizontal overflow or console error.
// Usage: node tools/road7-e2e.mjs [--base http://localhost:3002] [--out docs/reviews/2026-11-28-road-7] [--no-shots]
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
const outDir = flag("--out", "docs/reviews/2026-11-28-road-7");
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
  // ---- 1. Day 1 ----
  {
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-today");
    ok((await page.locator("[data-testid=day-eyebrow]").textContent()).includes("Ngày 1 / 364"), "Hôm nay opens day 1 of 364");
    const count = await page.locator("[data-testid=day-item]").count();
    ok(count >= 1 && count <= 3, `day 1 lists ${count} items (1–3)`);
    ok((await page.locator("[data-testid=day-why]").innerText()).includes("Chưa có khảo sát"), "no survey → starts at day 1 with a survey link");
    ok((await page.locator("[data-testid=day-go]").innerText()).trim() === "Bắt đầu", "one big Bắt đầu button");
    const href = await page.locator("[data-testid=day-go]").getAttribute("href");
    ok(/from=road&node=d1i1/.test(href ?? ""), `Bắt đầu links to the item with from=road&node (${href})`);
    await page.locator("[data-testid=day-go]").click();
    await page.waitForURL((u) => u.searchParams.get("node") === "d1i1", { timeout: 60000 });
    ok(true, "Bắt đầu opens the item screen");
    await context.close();
  }

  // ---- 2. Required item done → goal met; the next day waits for a later date ----
  {
    const today = await api("GET", "/ielts/road/today");
    for (const item of today.items.filter((i) => i.required)) await api("POST", `/ielts/road/items/${item.key}/done`);
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-today");
    await page.waitForSelector("[data-testid=day-reached]");
    ok((await page.locator("[data-testid=day-reached]").innerText()).includes("Đã đạt hôm nay") || (await page.locator("[data-testid=day-reached]").innerText()).includes("Hôm nay đã xong"), "required item done → goal met today");
    ok((await page.locator("[data-testid=day-eyebrow]").textContent()).includes("Ngày 1 /"), "still day 1 on the same date");
    await context.close();
    // Pretend the work was done yesterday: day 2 opens.
    await rest(`/rest/v1/road_item_progress?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ done_at: new Date(Date.now() - 36 * 3600e3).toISOString() }) });
    const next = await open("desktop", "light");
    await goto(next.page, "/ielts/plan", "day-today");
    ok((await next.page.locator("[data-testid=day-eyebrow]").textContent()).includes("Ngày 2 /"), "a later date opens day 2");
    await next.context.close();
  }

  // ---- 3. Lộ trình ----
  {
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan/road", "day-road");
    ok((await page.locator("[data-testid=day-week-row]").count()) === 52, "Lộ trình lists 52 weeks");
    const states = await page.locator("[data-testid=day-row]").evaluateAll((els) => els.map((e) => e.getAttribute("data-state")));
    ok(states[0] === "done" && states[1] === "current" && states.slice(2).every((s) => s === "locked"), `week 1: done, current, then locked (${states.join(",")})`);
    await page.locator("[data-testid=day-tabs] >> text=Hôm nay").click();
    await page.waitForSelector("[data-testid=day-today]");
    ok(true, "tab leads back to Hôm nay");
    await context.close();
  }

  // ---- 4. Survey band 5.5 → road starts at day 202 ----
  {
    await rest(`/rest/v1/ielts_profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ current_band: 5.5, road_start_day: null }) });
    const { context, page } = await open("desktop", "light");
    await goto(page, "/ielts/plan", "day-today");
    ok((await page.locator("[data-testid=day-eyebrow]").textContent()).includes("Ngày 202 /"), "survey band 5.5 starts at day 202");
    ok((await page.locator("[data-testid=day-why]").innerText()).includes("ngày 202"), "one line says why");
    await goto(page, "/ielts/plan/road", "day-road");
    ok((await page.locator("[data-testid=day-skipped]").innerText()).includes("1–201"), "Lộ trình notes the skipped days");
    await context.close();
  }

  // ---- 5. Screenshots + overflow: 3 sizes x light/dark ----
  for (const device of Object.keys(devices)) {
    for (const theme of ["light", "dark"]) {
      const { context, page } = await open(device, theme);
      await goto(page, "/ielts/plan", "day-today");
      ok((await overflow(page)) <= 0, `no horizontal overflow: today ${device} ${theme}`);
      await shot(page, `today-${device}-${theme}`);
      await goto(page, "/ielts/plan/road", "day-road");
      ok((await overflow(page)) <= 0, `no horizontal overflow: road ${device} ${theme}`);
      await shot(page, `road-${device}-${theme}`);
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
