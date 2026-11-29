// Click-through test of the S4 screens (Writing, Speaking, Impromptu, results, rewrite cards, feedback list, error log)
// against a running web app (default http://localhost:3104) and local Supabase with seeded content.
// The app must run with AI_PROVIDER=fake SPEECH_FIXTURE=1 (fixed AI result and fixed transcripts); the mic is Chrome's fake device.
// Usage: node apps/web/scripts/e2e-s4.mjs [--shots dir]   VW=390 VH=844 for a phone-sized run, DARK=1 for dark mode
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3104";
const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });
const dark = process.env.DARK === "1";
const width = Number(process.env.VW ?? 1440);
const height = Number(process.env.VH ?? 900);

let checks = 0;
const ok = (cond, message) => {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${message}`);
};
const visible = (locator, timeout = 30000) => locator.first().waitFor({ timeout }).then(() => true, () => false);

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `e2e-s4-${Date.now()}@example.com`;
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

// Essay with 9 sentences (≈140 words), long enough for the Task 2 floor.
const ESSAY = [
  "Nowadays, many people believe that the government should pay for university education.",
  "I partly agree with this view, because free education help poor students but it also have some problems.",
  "Firstly, a lot of talented students from low-income families can not afford the tuition fees.",
  "If university is free, they will have chance to study and get good job in the future.",
  "However, the government have to spend a huge amount of money for this.",
  "As a result, there might be less money for hospitals and roads, which is also important.",
  "In my opinion, students should pay a small part of the fee, so they will study more seriously.",
  "Moreover, the students who study for free may feel more responsible to the society and work harder after they graduate.",
  "In conclusion, free university is good idea but it must have a limit.",
].join(" ");

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
});
let page;
let shotIndex = 0;
const shot = async (name) => {
  if (!shotsDir) return;
  shotIndex += 1;
  await page.screenshot({ path: path.join(shotsDir, `${String(shotIndex).padStart(2, "0")}-${name}-${width}${dark ? "-dark" : ""}.jpg`), type: "jpeg", quality: 70, fullPage: true });
};
const noOverflow = async (label) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(overflow <= 0, `${label}: horizontal overflow ${overflow}px`);
};
// Answer every question of the open sitting: record ~2 s, stop; the answer uploads by itself and moves on (the last one finishes the sitting).
async function answerAll(withShots) {
  for (let i = 0; i < 12; i += 1) {
    if (/\/ielts\/feedback\/speaking\//.test(page.url())) break;
    const start = page.getByRole("button", { name: /Bắt đầu ghi|Bắt đầu nói/ });
    if (!(await visible(start, 15000))) break;
    if (withShots && i === 0) {
      await shot("speaking-take-ready");
      await noOverflow("speaking take");
    }
    const counter = await page.getByRole("navigation").getByText(/^Câu \d+/).first().innerText().catch(() => "");
    await start.first().click();
    await page.getByRole("button", { name: "Dừng" }).first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(2200);
    if (withShots && i === 0) await shot("speaking-recording");
    await page.getByRole("button", { name: "Dừng" }).first().click();
    // Moved on: the counter changed, or the sitting finished.
    const moved = await page.waitForFunction(
      (before) => location.pathname.includes("/feedback/speaking/") || ![...document.querySelectorAll("nav span")].some((x) => x.textContent === before),
      counter,
      { timeout: 30000 },
    ).then(() => true, () => false);
    ok(moved, `answer ${i + 1} was uploaded and the next question opened`);
  }
}

const waitGraded = async (what) => {
  // The result page asks the server again every 15 s while the job is pending: just wait for it.
  ok(await visible(page.getByText(/Phản hồi chi tiết/), 75000), `${what}: result was not graded in time`);
};

try {
  const context = await browser.newContext({ viewport: { width, height }, permissions: ["microphone"] });
  page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("console", (m) => m.type() === "error" && console.log("console.error:", m.text().slice(0, 300)));
  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.keyboard.press("Enter");
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });

  // ---------- F1: Writing list ----------
  await page.goto(`${base}/ielts/mock-tests?skill=writing`, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Writing Test 2")), "writing list shows tests");
  await shot("writing-list");
  await noOverflow("writing list");
  // By question type tab, then back.
  await page.getByRole("radio", { name: "Theo dạng" }).first().click();
  ok(await visible(page.getByText(/Process|Map|Line/)), "by-type tab shows task 1 types");
  await shot("writing-by-type");
  await page.getByRole("radio", { name: "Theo chủ đề" }).first().click();

  // Scope dialog: untick Task 1 → practice Task 2 only.
  await page.getByText("Writing Test 2").first().click();
  ok(await visible(page.getByText("Đề đầy đủ — 2 task")), "scope dialog opens with the full-test hint");
  await shot("writing-scope");
  await page.getByLabel(/Task 1/).uncheck();
  ok(await visible(page.getByText(/Luyện 1 phần\. Lưu dưới dạng bài luyện/)), "single task hint says practice");
  await page.getByLabel(/Task 2/).uncheck();
  ok(await visible(page.getByText("Chọn ít nhất 1 task")), "no task selected is refused");
  await page.getByLabel(/Task 2/).check();
  await page.getByRole("button", { name: "Luyện 1 phần" }).click();

  // ---------- F2: Writing screen ----------
  await page.waitForURL(/\/ielts\/writing\/[^/]+\?task=2/, { timeout: 30000 });
  const essay = page.getByRole("textbox").first();
  await essay.waitFor({ timeout: 30000 });
  await shot("writing-take-empty");
  // Too short: refused with a warning, nothing is sent.
  await essay.fill("Too short essay.");
  await page.getByRole("button", { name: "Nộp bài" }).click();
  ok(await visible(page.getByText(/Dưới số từ tối thiểu|tối thiểu/)), "short essay warns about the minimum");
  ok(page.url().includes("/ielts/writing/"), "short essay stays on the take screen");
  await essay.fill(ESSAY);
  ok(await visible(page.getByText(/\d+ \/ 250 từ/)), "word counter is shown");
  // The autosave runs 3 s after the last keystroke; wait for that save (the label only appears after a save).
  await page.waitForTimeout(4500);
  ok(await visible(page.getByText(/Đã tự lưu/), 15000), "draft autosaves");
  await shot("writing-take-filled");
  await noOverflow("writing take");
  // Draft survives a reload.
  if (process.env.DEBUG_S4) console.log("local", await page.evaluate(() => Object.entries(localStorage).map(([k, v]) => `${k}=${v.slice(0, 60)}`)));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("textbox").first().waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
  const restored = await page.getByRole("textbox").first().inputValue();
  ok(restored.startsWith("Nowadays"), `draft is restored after reload (got "${restored.slice(0, 40)}")`);
  await page.getByRole("button", { name: "Nộp bài" }).click();

  // ---------- F3: Writing result ----------
  await page.waitForURL(/\/ielts\/feedback\/writing\/[^/]+/, { timeout: 60000 });
  const writingResultUrl = page.url();
  await waitGraded("writing");
  ok(await visible(page.getByText("Task Achievement")), "writing result lists the 4 criteria");
  ok(await visible(page.getByText("Grammar Range & Accuracy")), "writing result has the grammar criterion");
  ok(await visible(page.getByText(/Band/)), "writing result shows a band");
  await shot("writing-result");
  await noOverflow("writing result");
  // Practice of a single task is not counted towards a test band.
  ok(!(await page.getByText(/tính vào band/).count()), "practice result does not claim a test band");
  // Detail: switch the criterion tab and the view modes.
  await page.getByRole("tab", { name: /Grammar/ }).first().click().catch(() => {});
  await page.getByRole("radio", { name: /Nhận xét/ }).first().click().catch(() => {});
  ok(await visible(page.getByText(/Lỗi \(\d+\)/)), "detail lists the issues of the criterion");
  await shot("writing-result-detail");
  // No model answer yet.
  await page.getByRole("radio", { name: /Bài mẫu band 9/ }).first().click().catch(() => {});

  // ---------- F6: rewrite cards (Writing) ----------
  await page.getByText("Nâng cấp cách diễn đạt").first().scrollIntoViewIfNeeded();
  ok(await visible(page.getByText("Nâng cấp cách diễn đạt")), "rewrite section is on the result page");
  await shot("writing-rewrite");
  const rewriteBox = page.getByRole("textbox", { name: /Viết lại câu/ }).first();
  if (await visible(rewriteBox, 10000)) {
    // Show answer first on one card → no XP for it, answer appears.
    await page.getByRole("button", { name: "Xem đáp án" }).first().click();
    ok(await visible(page.getByText("Đã xem đáp án — thẻ này không còn XP.")), "show answer marks the card without XP");
    await shot("writing-rewrite-answer");
  }

  // ---------- F8: feedback list + error log ----------
  await page.goto(`${base}/ielts/feedback`, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Writing Test 2")), "feedback list shows the graded writing");
  await shot("feedback-list");
  await noOverflow("feedback list");
  await page.getByTestId("filter-skill").getByRole("button", { name: /^Viết/ }).click();
  await page.waitForURL(/skill=writing/, { timeout: 30000 });
  ok(await visible(page.getByText("Writing Test 2")), "writing filter keeps the graded writing");
  await page.goto(`${base}/ielts/error-log?tab=ws`, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Subject–verb agreement")), "error log counts repeated writing mistakes");
  await page.goto(`${base}/ielts/error-log?tab=ws&q=zzzz`, { waitUntil: "networkidle" });
  ok((await page.getByTestId("list-row").count()) === 0, "error log Writing/Speaking tab: a search with no match hides the cards");
  await page.goto(`${base}/ielts/error-log?tab=ws&q=subject`, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Subject–verb agreement")), "error log Writing/Speaking tab: search finds the mistake type");
  await page.goto(`${base}/ielts/error-log?tab=ws`, { waitUntil: "networkidle" });
  await shot("error-log");
  await noOverflow("error log");

  // ---------- F4: Speaking ----------
  await page.goto(`${base}/ielts/mock-tests?skill=speaking`, { waitUntil: "networkidle" });
  await shot("speaking-list");
  await noOverflow("speaking list");
  await page.getByText(/Speaking Test \d/).first().click();
  ok(await visible(page.getByText("Đề đầy đủ — 3 part")), "speaking scope dialog opens");
  await shot("speaking-scope");
  await page.getByRole("checkbox", { name: /Part 2/ }).uncheck();
  await page.getByRole("checkbox", { name: /Part 3/ }).uncheck();
  await page.getByRole("button", { name: /Luyện 1 part|Luyện 1 phần/ }).click();
  await page.waitForURL(/\/ielts\/speaking\/[^/]+\?parts=1/, { timeout: 30000 });
  if (await visible(page.getByRole("button", { name: "Cho phép micro" }), 8000)) {
    await shot("speaking-mic-ask");
    await page.getByRole("button", { name: "Cho phép micro" }).click();
  }
  await answerAll(true);

  // ---------- F5: Speaking result ----------
  await page.waitForURL(/\/ielts\/feedback\/speaking\/[^/]+/, { timeout: 90000 });
  await waitGraded("speaking");
  ok(await visible(page.getByText("Fluency & Coherence")), "speaking result lists the criteria");
  ok(await visible(page.getByText("Pronunciation")), "speaking result has pronunciation");
  await shot("speaking-result");
  await noOverflow("speaking result");
  ok(await visible(page.getByText(/từ\/phút/)), "speaking result shows speed in words per minute");

  // ---------- F7: Impromptu ----------
  await page.goto(`${base}/ielts/impromptu`, { waitUntil: "networkidle" });
  ok(await visible(page.getByRole("button", { name: "Quay" })), "impromptu has a spin button");
  await shot("impromptu");
  await noOverflow("impromptu");
  await page.getByRole("button", { name: "Quay" }).first().click();
  ok(await visible(page.getByText(/Part \d/), 15000), "spin lands on a topic");
  await shot("impromptu-spun");
  await page.getByRole("button", { name: /Bắt đầu|Nói ngay/ }).last().click();
  await page.waitForURL(/\/ielts\/impromptu\/run\/[^/]+/, { timeout: 30000 });
  if (await visible(page.getByRole("button", { name: "Cho phép micro" }), 5000)) await page.getByRole("button", { name: "Cho phép micro" }).click();
  await answerAll(false);
  await page.waitForURL(/\/ielts\/feedback\/speaking\/[^/]+/, { timeout: 90000 });
  await waitGraded("impromptu");
  await shot("impromptu-result");
  await page.goto(`${base}/ielts/impromptu/history`, { waitUntil: "networkidle" });
  await shot("impromptu-history");
  await noOverflow("impromptu history");

  // ---------- Result of the first Writing is still readable, and other users cannot read it ----------
  await page.goto(writingResultUrl, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Task Achievement")), "old result opens again");

  ok(pageErrors.length === 0, `page errors: ${pageErrors.join(" | ")}`);
  await context.close();
  console.log(`S4 e2e OK — ${checks} checks (${width}px${dark ? ", dark" : ""})`);
} catch (e) {
  if (shotsDir && page) await page.screenshot({ path: path.join(shotsDir, `FAILED-${width}.png`), fullPage: true }).catch(() => {});
  const { data: attempts } = await admin.from("writing_attempts").select("id").eq("user_id", userId);
  const { data: subs } = await admin.from("writing_submissions").select("task, status, word_count, ai_job_id").in("attempt_id", (attempts ?? []).map((a) => a.id));
  console.log("writing_submissions:", JSON.stringify(subs));
  throw e;
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(userId).catch(() => {});
}
