// Click-through test of Q35b (simple structure): 4 tabs, one Today (top bar, Overview, notifications agree), old pages still open, band wording.
// against a running web app (default http://localhost:3099) and local Supabase with seeded content.
// Usage: node apps/web/scripts/e2e-structure.mjs [--shots dir]   VW=390 VH=844 for a phone-sized run, DARK=1 for dark mode
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3099";
const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });
const dark = process.env.DARK === "1";
const vw = Number(process.env.VW ?? 1440);

let checks = 0;
const ok = (cond, message) => {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${message}`);
};

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `e2e-structure-${Date.now()}@example.com`;
const password = "test-password-123";
const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) throw error;
const userId = created.user.id;
for (const [table, patch] of [
  ["profiles", { onboarded_at: new Date().toISOString(), display_name: "Lan" }],
  ["user_settings", { theme: dark ? "dark" : "light" }],
  ["ielts_profiles", { minutes_per_day: 60, days_per_week: 6, target_overall: 6.5 }],
]) {
  const { error: setupError } = await admin.from(table).update(patch).eq("user_id", userId);
  if (setupError) throw setupError;
}
const anon = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const { data: session, error: signInError } = await anon.auth.signInWithPassword({ email, password });
if (signInError) throw signInError;
const api = (method, route, body) =>
  fetch(`${base}/api/v1${route}`, { method, headers: { Authorization: `Bearer ${session.session.access_token}`, ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined }).then((r) => r.json());

const browser = await chromium.launch({ channel: "chrome", headless: true });
let page;
try {
  const context = await browser.newContext({ viewport: { width: vw, height: Number(process.env.VH ?? 900) }, colorScheme: dark ? "dark" : "light" });
  page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const suffix = `${vw}${dark ? "-dark" : ""}`;
  const shot = async (name) => shotsDir && (await page.screenshot({ path: path.join(shotsDir, `structure-${name}-${suffix}.png`), fullPage: true }));
  const phone = vw < 1024;
  const noSideScroll = async (where) => ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${where}: no horizontal overflow`);
  const bar = () => page.locator(phone ? '[data-testid="top-bar"]' : "aside").first();
  const menu = () => page.locator('nav[aria-label="Điều hướng chính"]:visible').filter({ has: page.locator('a[href="/ielts/me"]') }).first();

  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });

  // ── Opening the app lands on Today; 4 tabs, Today lit ───────────────────────
  await page.goto(`${base}/`);
  await page.waitForURL(/\/ielts\/plan\/today$/);
  const labels = await menu().locator("a").allInnerTexts();
  ok(JSON.stringify(labels.map((l) => l.trim().split("\n").pop())) === JSON.stringify(["Hôm nay", "Lộ trình", "Luyện tập", "Tôi"]), `4 tabs, got ${JSON.stringify(labels)}`);
  ok((await menu().locator('a[aria-current="page"]').innerText()).trim().split("\n").pop() === "Hôm nay", "Today tab is lit on Today");
  await noSideScroll("today");
  await shot("today");

  // ── One Today: top bar, Today screen, Overview and notification say the same ─
  const today = await api("GET", "/ielts/road/today");
  const total = today.items.length;
  ok(total >= 1 && total <= 3, `Today has 1–3 items, got ${total}`);
  const barText = await bar().innerText();
  ok(barText.includes(`Hôm nay 0/${total} việc`), `status says Hôm nay 0/${total} việc: ${barText.replace(/\n/g, " | ")}`);
  ok(/Tới band 7\.0 · 0%/.test(barText), "status labels progress to band 7.0");
  ok(!barText.includes("XP"), "no unlabelled XP in the bar");
  ok((await page.getByTestId("day-item").count()) === total, "Today screen lists the same items");
  await page.goto(`${base}/ielts/dashboard`);
  ok((await page.getByTestId("today-task").count()) === total, "Overview lists the same items");
  ok((await page.getByTestId("today-plan").count()) === 0, "Overview has no plan of its own");
  const overviewText = await page.getByTestId("today-tasks").innerText();
  ok(overviewText.includes(`0/${total} việc`), "Overview count agrees");
  await shot("overview");
  await page.goto(`${base}/ielts/dashboard/notifications`);
  const notif = await page.locator("main").innerText();
  ok(notif.includes(`còn ${total} mục`), `notification says ${total} items left`);

  // finish the first item: every number moves together
  // (an optional item, so the step stays the current one: finishing the required items opens the next step at once)
  const optional = today.items.find((item) => !item.required);
  ok(optional, "day 1 has an optional item");
  await api("POST", `/ielts/road/items/${optional.key}/done`);
  await page.goto(`${base}/ielts/plan/today`);
  ok((await bar().innerText()).includes(`Hôm nay 1/${total} việc`), "bar follows the finished item");
  await page.goto(`${base}/ielts/dashboard`);
  ok((await page.getByTestId("today-tasks").innerText()).includes(`1/${total} việc`), "Overview follows the finished item");

  // ── Tabs light up on the old pages; every old page opens ────────────────────
  const lit = async (route) => {
    const r = await page.goto(`${base}${route}`);
    ok(r && r.status() < 400, `${route} opens (${r?.status()})`);
    ok(!(await page.locator("main").innerText()).includes("This page could not be found"), `${route} is not a 404 view`);
    return (await menu().locator('a[aria-current="page"]').allInnerTexts()).map((x) => x.trim().split("\n").pop()).join(",");
  };
  for (const [route, tab] of [
    ["/ielts/plan", "Lộ trình"], ["/ielts/plan/week", "Lộ trình"],
    ["/ielts/practice", "Luyện tập"], ["/ielts/vocab", "Luyện tập"], ["/ielts/grammar", "Luyện tập"], ["/ielts/lessons", "Luyện tập"], ["/ielts/mock-tests", "Luyện tập"],
    ["/ielts/dictation", "Luyện tập"], ["/ielts/shadowing", "Luyện tập"], ["/ielts/pronunciation", "Luyện tập"], ["/ielts/feedback", "Luyện tập"],
    ["/ielts/error-log", "Luyện tập"], ["/ielts/samples", "Luyện tập"], ["/ielts/tools", "Luyện tập"],
    ["/ielts/me", "Tôi"], ["/ielts/dashboard", "Tôi"], ["/ielts/stats", "Tôi"], ["/ielts/tutor", "Tôi"], ["/account", "Tôi"], ["/settings", "Tôi"], ["/guide", "Tôi"],
  ]) {
    const got = await lit(route);
    ok(got === tab, `${route}: tab ${tab} is lit, got "${got}"`);
    await noSideScroll(route);
  }
  for (const [route, to] of [["/ielts/plan/road", /\/ielts\/plan\/week$/], ["/ielts/plan/map", /\/ielts\/plan$/]]) {
    await page.goto(`${base}${route}`);
    await page.waitForURL(to, { timeout: 30000 }); // a redirect inside a streamed layout is done by the client
    ok(to.test(page.url()), `${route} redirects`);
  }

  // ── Hubs ────────────────────────────────────────────────────────────────────
  await page.goto(`${base}/ielts/practice`);
  const tiles = await page.locator("main ul a").allInnerTexts();
  for (const name of ["Từ vựng", "Ngữ pháp", "Chính tả", "Shadowing", "Phát âm", "Đề thi thử"]) ok(tiles.some((x) => x.trim() === name), `Practice lists ${name}`);
  await shot("practice");
  await page.goto(`${base}/ielts/me`);
  const me = await page.locator("main").innerText();
  for (const name of ["Tổng quan", "Thống kê", "Thông báo", "Tài khoản", "Cài đặt", "Hướng dẫn sử dụng", "Đăng xuất"]) ok(me.includes(name), `Me lists ${name}`);
  await shot("me");

  // ── Pronunciation: a list, no map of its own ────────────────────────────────
  await page.goto(`${base}/ielts/pronunciation`);
  ok((await page.getByTestId("pron-list").count()) === 1 && (await page.locator(".road-un").count()) === 0, "pronunciation is a list, not a map");
  ok((await page.getByTestId("pron-unit").count()) === 8, "8 units");
  ok((await page.locator('[data-testid="pron-unit"][open]').count()) === 1, "only the current unit is open");
  await shot("pronunciation");

  // ── Words: step (not day), band without dashes ──────────────────────────────
  await page.goto(`${base}/ielts/plan`);
  await page.getByTestId("day-map").waitFor();
  const map = await page.getByTestId("day-map").innerText();
  ok(/Chưa có band/.test(map) && !/–\s*→|—\s*→/.test(map), "map: 'Chưa có band · làm khảo sát', no dash → 7.0");
  ok(!/\bNgày \d/.test(map), "map: no 'Ngày N' for road steps");
  await shot("map");
  await page.goto(`${base}/ielts/plan/week`);
  ok(!/\bNgày \d/.test(await page.locator("main").innerText()), "list: no 'Ngày N' for road steps");
  await page.goto(`${base}/ielts/stats`);
  ok(!(await page.locator("main").innerText()).includes("Band hiện tại"), "stats: self-reported band is not called 'hiện tại'");
  await page.goto(`${base}/settings`);
  ok(!/–\s*·\s*–/.test(await page.locator("main").innerText()), "settings: no row of dashes for the skill bands");

  // ── The AI tutor has one entry: top bar on a phone, sidebar on wide screens; no floating button ─────
  await page.goto(`${base}/ielts/plan/today`);
  ok((await page.locator('a.fixed[href="/ielts/tutor"]').count()) === 0, "no floating tutor button");
  if (phone) ok(await page.locator('[data-testid="top-bar"] a[href="/ielts/tutor"]').isVisible(), "tutor button is in the top bar");
  else {
    ok(await page.locator('aside a[href="/ielts/tutor"]').isVisible(), "tutor link is in the sidebar");
    ok((await page.locator('aside a[href="/ielts/me"]').count()) === 2, "sidebar: Me tab + the account block, both plain links to Me");
    ok((await page.locator('aside [role="menu"]').count()) === 0, "sidebar: no popover menu");
  }

  ok(errors.length === 0, `no page errors: ${errors.join(" | ")}`);
  console.log(`e2e-structure OK (${checks} checks, ${vw}px${dark ? ", dark" : ""})`);
} catch (e) {
  if (shotsDir && page) await page.screenshot({ path: path.join(shotsDir, `structure-FAIL-${vw}.png`), fullPage: true }).catch(() => {});
  console.error(String(e.message ?? e));
  process.exitCode = 1;
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(userId);
}
