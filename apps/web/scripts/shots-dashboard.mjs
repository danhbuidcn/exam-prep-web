// Click-through + screenshots of today's goal ring, notifications and statistics (plan code-sync-dashboard)
// against a running web app (default http://localhost:3099) and local Supabase.
// Usage: node apps/web/scripts/shots-dashboard.mjs [--shots dir]   VW=390 VH=844 for a phone-sized run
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
const width = Number(process.env.VW ?? 1440);
const phone = width < 1024;

let checks = 0;
const ok = (cond, message) => {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${message}`);
};

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `shots-dash-${Date.now()}@example.com`;
const password = "test-password-123";
const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) throw error;
const userId = created.user.id;
for (const [table, patch] of [
  ["profiles", { onboarded_at: new Date().toISOString(), display_name: "An" }],
  ["user_settings", { theme: "light" }],
  ["ielts_profiles", { minutes_per_day: 60, days_per_week: 6, target_overall: 7 }],
]) {
  const { error: setupError } = await admin.from(table).update(patch).eq("user_id", userId);
  if (setupError) throw setupError;
}
// History: some XP on earlier days, a badge note; nothing done today yet.
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString();
const seed = [
  ["vocab_session", 25, 1], ["grammar_correct", 10, 1], ["reading_drill", 15, 3], ["dictation_sentence", 10, 9], ["vocab_session", 25, 20], ["listening_drill", 10, 40],
];
for (const [kind, amount, ago] of seed) {
  const { error: e } = await admin.from("xp_events").insert({ user_id: userId, kind, amount, ref: `seed-${kind}-${ago}`, created_at: daysAgo(ago) });
  if (e) throw e;
}
const yesterday = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(Date.now() - 86_400_000));
await admin.from("streaks").upsert({ user_id: userId, current: 6, longest: 6, last_day: yesterday }, { onConflict: "user_id" });
await admin.from("notifications").insert({ user_id: userId, kind: "badge", title: "New badge", body: "3-day streak", created_at: daysAgo(2) });

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const context = await browser.newContext({ viewport: { width, height: Number(process.env.VH ?? 900) }, colorScheme: "light" });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const shot = async (name) => shotsDir && (await page.screenshot({ path: path.join(shotsDir, `${name}-${width}.png`), fullPage: true }));
  const noSideScroll = async (where) =>
    ok(await page.evaluate(() => { const box = document.querySelector("main") ?? document.body; return box.scrollWidth <= box.clientWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1; }), `${where}: no horizontal scroll`);

  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });

  // ── Dashboard: goal ring (phone top bar), "finish any one item" line ──
  await page.goto(`${base}/ielts/dashboard`);
  await page.getByTestId("greeting").waitFor();
  if (phone) {
    const ring = page.getByTestId("goal-ring");
    ok(await ring.isVisible(), "goal ring visible in the top bar");
    ok((await ring.getAttribute("aria-label")) === "Mục tiêu hôm nay: 0/20 XP", "goal = 60 min ÷ 3 = 20 XP");
  } else {
    ok(!(await page.getByTestId("top-bar").isVisible()), "no top bar on desktop");
  }
  const day = page.getByTestId("goal-day");
  if (await day.count()) ok((await day.textContent()).includes("Xong 1 mục bất kỳ"), "plan card: any one item meets today");
  await noSideScroll("dashboard");
  await shot("01-dashboard");

  // ── Account block: badge + notifications box (desktop) ──
  if (!phone) {
    await page.getByRole("button", { name: /Menu tài khoản, \d+ chưa đọc/ }).click();
    await shot("02-account-menu");
    await page.getByRole("button", { name: /^Thông báo, \d+ chưa đọc/ }).click();
    await page.getByTestId("notification-popover").waitFor();
    await shot("03-notification-box");
    await page.keyboard.press("Escape");
  }

  // ── Notifications page ──
  await page.goto(`${base}/ielts/dashboard/notifications`);
  await page.getByTestId("unread-chip").waitFor();
  ok((await page.getByTestId("notification").count()) >= 3, "notifications listed");
  ok(await page.getByRole("heading", { name: "Hôm qua" }).isVisible(), "grouped by day");
  await noSideScroll("notifications");
  await shot("04-notifications");
  await page.getByRole("button", { name: "Đánh dấu tất cả đã đọc" }).click();
  await page.waitForFunction(() => document.querySelector('[data-testid="unread-chip"]')?.textContent === "Đã đọc hết");
  await shot("05-notifications-read");

  // ── Statistics: month, week, 6 months ──
  for (const range of ["month", "week", "6m"]) {
    await page.goto(`${base}/ielts/stats?range=${range}`);
    await page.getByTestId("stats-xp").waitFor();
    const xpText = await page.getByTestId("stats-xp").textContent();
    // A range with no XP yet (e.g. a Monday morning for "week") shows the empty line instead of bars.
    ok(xpText.includes("Mục tiêu") || xpText.includes("Chưa có bài trong khoảng này"), `${range}: XP block has a goal line or the empty state`);
    await noSideScroll(`stats ${range}`);
    await shot(`06-stats-${range}`);
  }
  ok(errors.length === 0, `no page errors: ${errors.join(" | ")}`);
  console.log(`OK ${checks} checks at ${width}px`);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(userId);
}
