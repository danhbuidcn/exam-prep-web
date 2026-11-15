// Click-through test of the S5 screens (plan ready, dashboard, study plan, statistics, placement check)
// against a running web app (default http://localhost:3099) and local Supabase with seeded content.
// Usage: node apps/web/scripts/e2e-s5.mjs [--shots dir]   VW=390 VH=844 for a phone-sized run, DARK=1 for dark mode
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

const visible = (locator, timeout = 30000) => locator.first().waitFor({ timeout }).then(() => true, () => false);
let checks = 0;
const ok = (cond, message) => {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${message}`);
};

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `e2e-s5-${Date.now()}@example.com`;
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

const browser = await chromium.launch({ channel: "chrome", headless: true });
let page;
try {
  const context = await browser.newContext({ viewport: { width: Number(process.env.VW ?? 1440), height: Number(process.env.VH ?? 900) }, colorScheme: dark ? "dark" : "light" });
  page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const suffix = `${process.env.VW ?? 1440}${dark ? "-dark" : ""}`;
  const shot = async (name) => shotsDir && (await page.screenshot({ path: path.join(shotsDir, `${name}-${suffix}.png`), fullPage: true }));
  // The page clips overflow, so measure the content box: nothing may stick out of <main> (or the body on take screens).
  const noSideScroll = async (where) =>
    ok(await page.evaluate(() => { const box = document.querySelector("main") ?? document.body; return box.scrollWidth <= box.clientWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1; }), `${where}: no horizontal scroll`);

  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });

  // ── F1: plan ready (creates week 1) ─────────────────────────────────────────
  await page.goto(`${base}/ielts/onboarding/ready`);
  ok(await visible(page.getByRole("heading", { name: "Lộ trình lên Band 6.5 của Lan đã sẵn sàng!" })), "plan ready title");
  ok(await visible(page.getByText(/Cần ~\d+–\d+ giờ/)), "hours needed line");
  ok(await visible(page.getByText(/\+\d+ tuần/)), "more weeks card");
  await noSideScroll("plan ready");
  await shot("s5-ready");

  // ── F8: dashboard ───────────────────────────────────────────────────────────
  await page.getByRole("link", { name: "Bỏ qua" }).click();
  await page.waitForURL(/\/ielts\/dashboard/, { timeout: 180000 });
  ok(await visible(page.getByRole("heading", { name: "Chào Lan" })), "greeting");
  ok(await visible(page.getByTestId("band-pair").getByText("3.0 → 6.5")), "predicted → target band");
  ok(await visible(page.getByTestId("today-plan")), "today's plan block");
  const tasks = await page.getByTestId("plan-task").count();
  const restDay = await visible(page.getByText("Hôm nay là ngày nghỉ"), 1000);
  ok(tasks > 0 || restDay, "today has tasks (or is a rest day)");
  if (tasks > 0) ok(await visible(page.getByText("BẮT ĐẦU TỪ ĐÂY")), "start-here group");
  // Pre-IELTS learner: the suggestion is "Build the basics first"; "Later" moves to the next one.
  ok(await visible(page.getByTestId("suggestion").getByText("Xây nền tảng trước đã")), "pre-IELTS suggestion");
  await noSideScroll("dashboard");
  await shot("s5-dashboard");
  await page.getByTestId("suggestion").getByRole("button", { name: "Để sau" }).first().click();
  ok(await visible(page.getByTestId("suggestion").getByText("Tìm band khởi đầu")), "next suggestion after Later");

  // ── F6: study plan ──────────────────────────────────────────────────────────
  await page.goto(`${base}/ielts/plan`);
  ok(await visible(page.getByRole("heading", { name: /tuần để đạt Band 6.5/ })), "plan banner");
  ok((await page.getByTestId("week-strip").getByRole("link").count()) === 7, "7 days in the week strip");
  await noSideScroll("plan");
  await shot("s5-plan");
  const other = page.getByTestId("week-strip").getByRole("link").filter({ hasNot: page.locator('[aria-current="date"]') });
  const days = await page.getByTestId("week-strip").getByRole("link").all();
  let picked = false;
  for (const link of days) {
    if ((await link.getAttribute("aria-current")) === "date") continue;
    await link.click();
    await page.waitForURL(/day=/);
    ok(await visible(page.getByTestId("other-day")), "other day panel");
    picked = true;
    break;
  }
  void other;
  ok(picked, "picked another day");
  await page.goto(`${base}/ielts/plan`);
  await page.getByTestId("journey").locator("summary").click();
  ok(await visible(page.getByText("Bạn đang ở đây")), "tiers with you-are-here");
  ok(await visible(page.getByText("Mốc 1 · Band")), "milestones listed");
  await page.getByRole("button", { name: "Cập nhật lộ trình" }).click();
  ok(await visible(page.getByText("Đã cập nhật lộ trình tuần này.")), "update plan toast");

  // ── F10: statistics ─────────────────────────────────────────────────────────
  await page.goto(`${base}/ielts/stats`);
  ok(await visible(page.getByTestId("stats-activity")), "activity block");
  ok(await visible(page.getByText("Chưa có bài thi nào")), "recent tests empty state");
  ok(await visible(page.getByTestId("stats-mastery").getByText("Opinion 0/2")), "mastery: first type learning 0/2");
  await page.getByRole("link", { name: "3 tháng" }).click();
  await page.waitForURL(/range=3m/);
  ok((await page.getByRole("link", { name: "3 tháng" }).getAttribute("aria-current")) === "page", "range switch");
  await noSideScroll("stats");
  await shot("s5-stats");

  // ── F2: placement check ─────────────────────────────────────────────────────
  await page.goto(`${base}/ielts/diagnostic`);
  ok(await visible(page.getByText("Làm một lần cho xong")), "intro warning");
  await shot("s5-diagnostic-intro");
  await page.getByRole("link", { name: "Bắt đầu" }).click();
  await page.waitForURL(/diagnostic\/run/);
  let finished = false;
  for (let step = 0; step < 6 && !finished; step++) {
    const state = await Promise.race([
      page.getByTestId("testlet").waitFor().then(() => "testlet"),
      page.getByTestId("placement-result").waitFor().then(() => "result"),
    ]);
    if (state === "result") {
      finished = true;
      break;
    }
    if (step === 0) {
      ok(await visible(page.getByTestId("testlet-label").getByText("Đọc · Testlet 1/3")), "first testlet is reading 1/3");
      await page.getByTestId("testlet-next").click();
      ok(await visible(page.getByText("Trả lời ít nhất 1 câu để đi tiếp.")), "needs one answer");
      await noSideScroll("placement testlet");
      await shot("s5-diagnostic-run");
    }
    const label = await page.getByTestId("testlet-label").textContent();
    // Answer the first question: a text box or the first option.
    const box = page.getByTestId("testlet").locator('input[type="text"], input:not([type])').first();
    if (await box.isVisible().catch(() => false)) await box.fill("a");
    else await page.getByTestId("testlet").locator('[role="radio"], [role="checkbox"]').first().click();
    await page.getByTestId("testlet-next").click();
    await page.waitForFunction((old) => document.querySelector('[data-testid="testlet-label"]')?.textContent !== old || document.querySelector('[data-testid="placement-result"]'), label, { timeout: 20000 });
  }
  ok(await visible(page.getByTestId("placement-result")), "placement result");
  ok(await visible(page.getByTestId("result-reading").getByText(/\d\.\d/)), "reading band");
  await shot("s5-diagnostic-result");
  await page.getByRole("button", { name: "Cập nhật lộ trình" }).click();
  await page.waitForURL(/\/ielts\/plan/);
  const { data: attempts } = await admin.from("attempts").select("skill, band").eq("user_id", userId).eq("mode", "diagnostic");
  ok(attempts.length >= 1, "placement attempts saved");
  await page.goto(`${base}/ielts/dashboard`);
  ok(!(await visible(page.getByTestId("suggestion").getByText("Tìm band khởi đầu"), 2000)), "placement suggestion gone after the check");

  ok(errors.length === 0, `no page errors: ${errors.join(" | ")}`);
  console.log(`e2e-s5 ok: ${checks} checks (${suffix})`);
} catch (e) {
  if (page && shotsDir) await page.screenshot({ path: path.join(shotsDir, "s5-failure.png"), fullPage: true }).catch(() => {});
  throw e;
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(userId);
}
