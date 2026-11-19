// Browser test + screenshots of the learning road (F11) against a running app (web on $BASE + local Supabase).
// Creates a throwaway user, walks the road (new learner → skip placement → finish a step → next step opens) and takes
// screenshots at 390 / 768 / 1440 × light / dark. Exit code 1 on any failed check, horizontal overflow or console error.
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY. One browser, no parallel runs.
// Usage: node tools/road-e2e.mjs [--base http://localhost:3011] [--out docs/reviews/2026-11-19-road-f11] [--no-shots]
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
const base = flag("--base", "http://localhost:3011");
const outDir = flag("--out", "docs/reviews/2026-11-19-road-f11");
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

// ---- throwaway user ----
const email = `road-e2e-${randomUUID()}@example.com`;
const password = "road-e2e-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId) { console.error("could not create user", created); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Road Tester" }) });
const session = await (await fetch(`${sb}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: anon, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })).json();
const api = (method, p, body) => fetch(`${base}/api/v1${p}`, { method, headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).then((r) => r.json());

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
const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(outDir, `${name}.png`) }); };

try {
  // ---- 1. A new learner lands on the road ----
  {
    const { context, page } = await open("desktop", "light");
    await page.goto(`${base}/`);
    await page.waitForURL(/\/ielts\/plan/, { timeout: 30000 });
    ok(true, "/ opens the road");
    await page.waitForSelector("[data-testid=road]");
    ok((await page.locator('[data-testid=road] [data-state=current]').count()) === 1, "exactly one current step");
    ok((await page.locator('[data-state=locked]').count()) === 9, "the other 9 steps of unit 1 are locked");
    ok((await page.locator("[data-testid=road-side] [data-item=diag]").count()) === 1, "right column offers the placement check first");
    ok((await page.locator("[data-testid=road-today]").innerText()).includes("1"), "top bar says 1 item is enough today");
    const firstHref = await page.locator("[data-testid=road-side] [data-item]").nth(1).locator("a").getAttribute("href");
    ok(/from=road&node=u1s1i1/.test(firstHref ?? ""), `item link carries from=road&node (${firstHref})`);

    // Locked step: toast, nothing opens.
    await page.locator('[data-state=locked]').first().click();
    await page.waitForSelector("[data-sonner-toast]");
    ok(true, "locked step shows a toast");

    // Skip the placement check.
    await page.getByRole("button", { name: /Bỏ qua kiểm tra đầu vào/ }).click();
    await page.waitForFunction(() => !document.querySelector("[data-testid=road-side] [data-item=diag]"));
    ok(true, "placement check skipped");
    await context.close();
  }

  // ---- 2. Finish every item of step 1 → step 2 opens (result screens report the item) ----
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
    await page.waitForSelector("[data-state=current]");
    ok((await page.locator("[data-testid=step-2]").getAttribute("data-state")) === "current", "back on the road: step 2 is current");
    ok((await page.locator("[data-testid=step-1]").getAttribute("data-state")) === "done", "step 1 is done");
    await page.waitForSelector("[data-sonner-toast]");
    ok(/Bước 1/.test(await page.locator("[data-sonner-toast]").first().innerText()), "toast says step 1 is done");
    ok((await page.locator("[data-testid=road-streak]").innerText()).trim() === "1", "streak is 1");
    ok((await page.locator("[data-testid=road-today]").innerText()).includes("Đạt hôm nay"), "today's goal shows as met");
    await context.close();
  }

  // ---- 3. Take screens opened from the road: exit goes back to the road ----
  {
    // A learner placed in the "format" tier (unit 13) has Reading, Listening, review and check items.
    await rest(`/rest/v1/ielts_profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ road_start_unit: 13 }) });
    const road = await api("GET", "/ielts/road");
    ok(road.current.index === 13, "start unit 13: the road opens on unit 13");
    const { context, page } = await open("desktop", "light");
    const byKind = (kind) => road.current.steps.flatMap((s) => s.items).find((i) => i.kind === kind && i.href);
    for (const kind of ["grammar", "dictation", "reading", "listening", "grammar_check", "weekly_check"]) {
      const item = byKind(kind);
      if (!item) { console.log(`skip  ${kind}: no such item in unit 1`); continue; }
      await page.goto(`${base}${item.href}`);
      await page.waitForLoadState("domcontentloaded");
      const exit = page.locator("header a[aria-label='Lộ trình'], header button[aria-label='Lộ trình']");
      await exit.first().waitFor({ timeout: 15000 }).catch(() => {});
      ok((await exit.count()) > 0, `${kind}: exit button is "Lộ trình" (${item.href})`);
    }
    await context.close();
  }

  await rest(`/rest/v1/ielts_profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ road_start_unit: 1 }) });

  // ---- 4. Screenshots: 3 sizes × light/dark ----
  for (const [device] of Object.entries(devices)) {
    for (const theme of ["light", "dark"]) {
      const { context, page } = await open(device, theme);
      await page.goto(`${base}/ielts/plan`);
      await page.waitForSelector("[data-testid=road]");
      await page.waitForTimeout(500);
      ok((await overflow(page)) <= 0, `${device}-${theme}: no horizontal overflow on the road`);
      await shot(page, `road-01-duong-${device}-${theme}`);
      if (device !== "desktop") {
        await page.locator("[data-testid=step-2]").click();
        await page.waitForSelector(".upop");
        ok((await overflow(page)) <= 0, `${device}-${theme}: no overflow with the step popover`);
        await shot(page, `road-02-the-buoc-${device}-${theme}`);
        await page.keyboard.press("Escape");
        ok((await page.locator(".upop").count()) === 0, `${device}-${theme}: Esc closes the popover`);
      }
      await page.locator("[data-testid=unit-banner]").click();
      await page.waitForSelector(".upk");
      await shot(page, `road-03-danh-sach-chang-${device}-${theme}`);
      await page.locator("[data-unit='3']").click();
      await page.waitForSelector("[data-testid=step-21]");
      ok((await page.locator("[data-testid=step-21]").getAttribute("data-state")) === "locked", `${device}-${theme}: future unit previews locked`);
      await shot(page, `road-04-chang-sau-${device}-${theme}`);
      await page.goto(`${base}/ielts/plan/week`);
      await page.waitForSelector("[data-testid=road-list]");
      ok((await overflow(page)) <= 0, `${device}-${theme}: no horizontal overflow on the list view`);
      await shot(page, `road-05-danh-sach-${device}-${theme}`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
console.log(failures ? `${failures} failure(s)` : "road-e2e: OK");
process.exit(failures ? 1 : 0);
