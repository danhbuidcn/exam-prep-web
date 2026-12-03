// Click-through test of Q35 (learn ahead): the next day opens at once, pace 12/9/6, status chip, "Thi vượt chặng" (fail, retake, pass)
// against a running web app (default http://localhost:3099) and local Supabase with seeded content.
// Usage: node apps/web/scripts/e2e-learn-ahead.mjs [--shots dir]   VW=390 VH=844 for a phone-sized run, DARK=1 for dark mode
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
const email = `e2e-ahead-${Date.now()}@example.com`;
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
  const shot = async (name) => shotsDir && (await page.screenshot({ path: path.join(shotsDir, `learn-ahead-${name}-${suffix}.png`), fullPage: true }));
  const noSideScroll = async (where) =>
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${where}: no horizontal overflow`);
  const text = (testId) => page.getByTestId(testId).first().innerText();

  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });

  // ── Hôm nay: goal by pace, nothing done yet ─────────────────────────────────
  await page.goto(`${base}/ielts/plan/today`);
  await page.getByTestId("pace-card").waitFor();
  ok((await text("pace-goal")) === "Hôm nay: Bước 1 (1 bước)", "day 1 goal: Bước 1 (1 bước)");
  ok((await text("pace-chip")) === "Đúng tiến độ", "on track before any work");
  ok((await text("day-eyebrow")).includes("NGÀY 1 / 364"), "Today is day 1");
  await noSideScroll("today day 1");
  await shot("today-first");

  // ── Finish the required items of day 1 → day 2 opens at once ────────────────
  const today1 = await api("GET", "/ielts/road/today");
  for (const item of today1.items.filter((i) => i.required)) await api("POST", `/ielts/road/items/${item.key}/done`);
  await page.reload();
  await page.getByTestId("day-reached").waitFor();
  ok((await text("day-eyebrow")).includes("NGÀY 2 / 364"), "day 2 is open the same day");
  ok((await text("day-reached")).includes("Đã đạt hôm nay"), "goal reached today");
  ok((await text("day-go")) === "Học tiếp Bước 2", "button says 'Học tiếp Bước 2'");
  ok((await text("pace-card")).includes("Đã đạt mức tối thiểu hôm nay (1 bước)"), "pace card says the minimum is done");
  await noSideScroll("today day 2");
  await shot("today-ahead");

  // ── Map: status chip, exam entry, locked day toast says no waiting ──────────
  await page.goto(`${base}/ielts/plan`);
  await page.getByTestId("day-map").waitFor();
  ok((await text("pace-chip")) === "Đúng tiến độ", "map chip: on track");
  ok(await page.getByTestId("exam-open").isVisible(), "'Thi vượt chặng' on the unit being learned");
  ok((await page.locator(".road-un.lit").count()) === 1 && (await page.getByTestId("day-1").getAttribute("data-state")) === "done", "day 1 done, day 2 lit");
  await noSideScroll("map");
  await shot("map");

  // ── Pace screen: 6 months → saved, shown on Today ───────────────────────────
  await page.getByTestId("pace-chip").click();
  await page.waitForURL(/\/ielts\/plan\/pace/);
  await page.getByTestId("pace-options").waitFor();
  ok((await page.getByTestId("pace-12").getAttribute("aria-checked")) === "true", "12 months is the default pace");
  await page.getByTestId("pace-6").click();
  ok((await page.getByTestId("pace-6").getAttribute("aria-checked")) === "true", "6 months picked");
  await noSideScroll("pace screen");
  await shot("pace");
  await page.getByTestId("pace-save").click();
  await page.waitForURL(/\/ielts\/plan\/today/);
  await page.getByTestId("pace-card").waitFor();
  ok((await text("pace-card")).includes("Tốc độ 6 tháng"), "Today shows the 6-month pace");
  const saved = await admin.from("ielts_profiles").select("road_pace").eq("user_id", userId).single();
  ok(saved.data?.road_pace === 6, "road_pace = 6 saved in the database");

  // ── Thi vượt chặng: fail, retake, pass ──────────────────────────────────────
  await page.goto(`${base}/ielts/plan/exam?unit=1`);
  await page.getByTestId("exam-intro").waitFor();
  await noSideScroll("exam intro");
  await shot("exam-intro");
  await page.getByTestId("exam-start").click();
  await page.getByTestId("exam-question").waitFor();
  ok((await text("exam-count")) === "Câu 1/20", "exam starts at question 1/20");
  const latest = async () => (await admin.from("road_unit_exams").select("id, questions").eq("user_id", userId).order("created_at", { ascending: false }).limit(1).single()).data;
  const answerAll = async (picker) => {
    const exam = await latest();
    for (let i = 0; i < exam.questions.length; i++) {
      await page.getByTestId("exam-option").nth(picker(exam.questions[i])).click();
      if (i === 5) await shot("exam-question");
      await page.getByTestId("exam-next").click();
    }
    await page.getByTestId("exam-result").waitFor();
  };
  await answerAll((q) => (q.answer + 1) % q.options.length);
  ok((await page.getByTestId("exam-result").getAttribute("data-passed")) === "false", "all wrong → not passed");
  ok((await text("exam-result")).includes("Chưa qua lần này"), "fail title");
  await noSideScroll("exam fail");
  await shot("exam-fail");
  await page.getByTestId("exam-retry").click();
  await page.getByTestId("exam-question").waitFor();
  const retake = await latest();
  ok(retake.questions.length === 20, "retake has 20 questions");
  await answerAll((q) => q.answer);
  ok((await page.getByTestId("exam-result").getAttribute("data-passed")) === "true", "all right → passed");
  ok((await text("exam-result")).includes("Qua chặng 1!") && (await text("exam-result")).includes("20/20"), "pass title and score");
  await noSideScroll("exam pass");
  await shot("exam-pass");

  // ── Back on the map: unit 1 mastered (own colour), unit 2 current ───────────
  await page.getByTestId("exam-map").click();
  await page.getByTestId("day-map").waitFor();
  const banner = await page.getByTestId("unit-banner").innerText();
  ok(/chặng 2/i.test(banner), `map opens on unit 2 (${banner.replace(/\n/g, " | ")} @ ${page.url()})`);
  ok(!(await page.getByTestId("exam-open").count()) || (await page.getByTestId("exam-open").getAttribute("href")) === "/ielts/plan/exam?unit=2", "exam entry now belongs to unit 2");
  await page.locator(".ubn-a").first().click();
  await page.getByTestId("exam-mastered").waitFor();
  await page.waitForFunction(() => document.querySelectorAll(".road-un.mst").length === 10).catch(() => {});
  ok((await page.locator(".road-un.mst").count()) === 10, "all 10 days of unit 1 carry the 'passed by exam' colour");
  ok((await page.getByTestId("unit-banner").innerText()).includes("Đã thi vượt"), "unit 1 banner says it was passed by exam");
  await noSideScroll("map unit 1");
  const today2 = await api("GET", "/ielts/road/today");
  ok(today2.day === 11, "Today is day 11 after the unit exam");
  await shot("map-after");
  await page.goto(`${base}/ielts/plan/today`);
  await page.getByTestId("pace-card").waitFor();
  ok((await text("day-eyebrow")).includes("NGÀY 11 / 364"), "Today page is day 11");
  await noSideScroll("today after exam");

  ok(errors.length === 0, `no page errors (${errors.join(" | ")})`);
  console.log(`e2e learn ahead: ${checks} checks passed`);
} catch (e) {
  if (page) await page.screenshot({ path: "/tmp/e2e-learn-ahead-fail.png", fullPage: true }).catch(() => {});
  throw e;
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(userId);
}
