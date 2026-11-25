// Click-through test of the F8 pronunciation path (path → rule cards → exercises → result → path) and the 44-sound chart,
// against a running web app (default http://localhost:3099) and local Supabase with unit 0 seeded (content/scripts/seed-pronunciation.mjs).
// Usage: node apps/web/scripts/e2e-pron.mjs [--shots dir]   VW=390 VH=844 for a phone-sized run, DARK=1 for dark mode
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const unit0 = JSON.parse(readFileSync(path.join(here, "../../../content/pronunciation/units/unit-0.json"), "utf8"));
const base = process.env.BASE_URL ?? "http://localhost:3099";
const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });
const dark = process.env.DARK === "1";
const width = Number(process.env.VW ?? 1440);

const visible = (locator, timeout = 30000) => locator.first().waitFor({ timeout }).then(() => true, () => false);
let checks = 0;
const ok = (cond, message) => {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${message}`);
};
const exact = (text) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`);

/** Letter positions of part `target` (same rule as groupLetters in packages/core/src/pronunciation/grade.ts). */
const groupLetters = (item) => {
  const out = [];
  let offset = 0;
  item.parts.forEach(([letters], i) => {
    for (let j = 0; j < letters.length; j++) if (i === item.target) out.push(offset + j);
    offset += letters.length;
  });
  return out;
};

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `e2e-pron-${Date.now()}@example.com`;
const password = "test-password-123";
const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) throw error;
const userId = created.user.id;
for (const [table, patch] of [
  ["profiles", { onboarded_at: new Date().toISOString(), display_name: "Lan" }],
  ["user_settings", { theme: dark ? "dark" : "light" }],
]) {
  const { error: setupError } = await admin.from(table).update(patch).eq("user_id", userId);
  if (setupError) throw setupError;
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
let page;
try {
  const context = await browser.newContext({ viewport: { width, height: Number(process.env.VH ?? 900) }, colorScheme: dark ? "dark" : "light" });
  page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const suffix = `${width}${dark ? "-dark" : ""}`;
  const shot = async (name) => shotsDir && (await page.screenshot({ path: path.join(shotsDir, `${name}-${suffix}.png`), fullPage: true }));
  const noSideScroll = async (where) =>
    ok(await page.evaluate(() => { const box = document.querySelector("main") ?? document.body; return box.scrollWidth <= box.clientWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1; }), `${where}: no horizontal scroll`);

  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });

  // ── Path: new learner on unit 0 · step 1 ───────────────────────────────────
  await page.goto(`${base}/ielts/pronunciation`);
  ok(await visible(page.getByTestId("pron-path")), "path page");
  ok((await page.getByTestId("pn-pos").innerText()).replace(/\s+/g, " ").includes("Chặng 0 · Bước 1/7"), "top bar: unit 0 · step 1/7");
  ok((await page.getByTestId("pn-step-s0-1").getAttribute("data-state")) === "current", "step 1 is current");
  ok((await page.getByTestId("pn-step-s0-2").getAttribute("data-state")) === "locked", "step 2 is locked");
  await noSideScroll("path");
  await shot("01-path-new");
  await page.getByTestId("pn-step-s0-2").click();
  ok(await visible(page.getByText("Đạt Bước 1 để mở")), "locked step toast");

  await page.getByTestId("pn-step-s0-1").click();
  const start = page.getByTestId("pn-start").locator("visible=true");
  ok(await visible(start), "step details with Start");
  ok(await visible(page.getByText("Đạt từ 80% để mở Bước 2").locator("visible=true")), "pass rule in the details");
  await shot("02-path-step");
  await start.first().click();

  // ── Lesson: rule cards ──────────────────────────────────────────────────────
  await page.waitForURL(/\/ielts\/pronunciation\/step\/s0-1/);
  ok(await visible(page.getByTestId("pn-card")), "rule card");
  ok(await visible(page.getByText("Thẻ luật 1/3")), "card 1/3");
  await noSideScroll("rule card");
  await shot("03-card");
  for (let i = 0; i < 3; i++) await page.getByTestId("pn-card-next").click();

  // ── Exercises: first item wrong, the rest right, then the redo round ─────────
  const items = unit0.steps[0].items;
  const answer = async (item, right) => {
    const card = page.getByTestId("pn-item");
    if (["count", "hear-ipa", "word-ipa", "pair", "context", "spell", "weak"].includes(item.type) || (item.type === "ipa-word" && !item.typed)) {
      const options = item.options.map((o) => (Array.isArray(o) ? o[0] : o));
      const pick = right ? item.answer : options.find((o) => o !== item.answer);
      await card.locator(".pn-o").filter({ has: page.locator("b", { hasText: exact(pick) }) }).click();
    } else if (item.type === "ipa-word") await page.getByTestId("pn-typed").fill(right ? item.answer : "zzz");
    else if (item.type === "group") for (const i of right ? groupLetters(item) : [0]) await card.locator(".pn-l").nth(i).click();
    else if (item.type === "silent") await card.locator(".pn-l").nth(right ? item.silent[0] : item.silent[0] === 0 ? 1 : 0).click();
    else if (item.type === "stress") await card.locator(".pn-syl").nth(right ? item.answer : item.answer === 0 ? 1 : 0).click();
    else if (item.type === "sort")
      for (const [word, bin] of item.words) {
        await card.locator(".pn-bank .pn-chip", { hasText: exact(word) }).click();
        await card.getByRole("button", { name: `Rổ /${right ? bin : item.bins.find((b) => b !== bin)}/` }).click();
      }
    await page.getByTestId("pn-check").click();
    const feedback = page.getByTestId("pn-feedback");
    await feedback.waitFor();
    return (await feedback.getAttribute("data-correct")) === "true";
  };

  for (const [i, item] of items.entries()) {
    ok(await visible(page.getByTestId("pn-progress").getByText(`Câu ${i + 1}/${items.length}`)), `progress Câu ${i + 1}`);
    if (i === 0) await shot("04-item");
    if (item.type === "hear-ipa") ok(await visible(page.getByTestId("pn-item").locator(".pn-play")), `item ${i + 1}: listen button (audio seeded)`);
    const right = await answer(item, i !== 0);
    ok(right === (i !== 0), `item ${i + 1} graded ${i !== 0 ? "right" : "wrong"} by the server`);
    if (i === 0) {
      ok(await visible(page.getByText("Chưa đúng")), "wrong feedback");
      ok(await visible(page.getByText(/^Đáp án:/)), "answer shown");
      await noSideScroll("feedback");
      await shot("05-item-wrong");
    }
    if (i === 2) await shot("06-item-listen-right");
    await page.getByTestId("pn-next").click();
  }
  ok(await visible(page.getByText("Làm lại câu sai 1/1")), "redo round");
  ok(await visible(page.getByTestId("pn-item").getByText("Làm lại câu sai")), "redo chip");
  ok((await page.locator('.pn-o[aria-pressed="true"]').count()) === 0, "redo starts with nothing picked");
  await shot("07-redo");
  ok(await answer(items[0], true), "redo answer right");
  await page.getByTestId("pn-next").click();

  // ── Result: 7/8 = 88%, passed, step 2 opened ────────────────────────────────
  const result = page.getByTestId("pn-result");
  ok(await visible(result), "result");
  ok((await result.getAttribute("data-passed")) === "true", "passed");
  ok(await visible(result.getByText("Đạt · 7/8 câu đúng")), "7/8 right (first answers only)");
  ok(await visible(page.getByText("Xong Bước 1 · Đã mở Bước 2")), "opened step 2");
  ok(await visible(page.getByText("Câu sai · 1")), "wrong list");
  await noSideScroll("result");
  await shot("08-result-pass");
  await page.getByTestId("pn-continue").click();

  // ── Back on the path: toast, step 2 current, mistake log ────────────────────
  await page.waitForURL((u) => u.pathname === "/ielts/pronunciation");
  ok(await visible(page.getByText("Xong Bước 1")), "done toast");
  ok((await page.getByTestId("pn-step-s0-1").getAttribute("data-state")) === "done", "step 1 done");
  ok((await page.getByTestId("pn-step-s0-2").getAttribute("data-state")) === "current", "step 2 current");
  if (width >= 1024) ok(await visible(page.getByTestId("pn-mistakes").getByText("1 từ · ôn ở bước Ôn tập đầu chặng sau")), "mistake log card");
  await page.waitForTimeout(2000); // the opened step's "arrive" animation starts after 1.1 s
  await shot("09-path-after");

  // ── Unit picker and a unit without content ──────────────────────────────────
  await page.getByTestId("pn-unit-banner").click();
  ok(await visible(page.getByText("Chặng 7 · Âm trong câu")), "unit list");
  await shot("10-units");
  await page.locator('[data-unit="2"]').click();
  ok(await visible(page.getByTestId("pn-unit-banner").getByText("Cặp âm dễ nhầm")), "unit 2 shown");
  await page.getByTestId("pn-step-s2-1").click();
  ok(await visible(page.getByText(/Chặng này đang được soạn|Đạt Bước 2 để mở/)), "locked unit toast");

  // ── Road link: next step, keeps the road parameters ─────────────────────────
  await page.goto(`${base}/ielts/pronunciation/step/next?from=road&node=u1s1i1`);
  await page.waitForURL(/\/ielts\/pronunciation\/step\/s0-2\?from=road&node=u1s1i1/);
  ok(await visible(page.getByRole("link", { name: "Lộ trình" })), "exit goes back to the road");

  // ── 44-sound chart ──────────────────────────────────────────────────────────
  await page.goto(`${base}/ielts/pronunciation/sounds`);
  ok((await page.locator("tr[data-sound]").count()) === 44, "44 sounds");
  ok(await visible(page.getByText("ee, ea, e, ie, ey (sea, me, piece, key)")), "spelling column");
  await noSideScroll("sounds");
  await shot("11-sounds");
  await page.getByRole("link", { name: /Nguyên âm đôi/ }).click();
  await page.waitForURL(/family=diph/);
  ok((await page.locator("tr[data-sound]").count()) === 8, "8 diphthongs");

  ok(errors.length === 0, `no page errors: ${errors.join(" | ")}`);
  console.log(`e2e-pron ${suffix}: ${checks} checks passed`);
} catch (e) {
  if (page && shotsDir) await page.screenshot({ path: path.join(shotsDir, `failure-${width}${dark ? "-dark" : ""}.png`), fullPage: true }).catch(() => undefined);
  throw e;
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(userId);
}
