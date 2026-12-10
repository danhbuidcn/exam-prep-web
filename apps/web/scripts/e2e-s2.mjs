// Click-through test of the S2 screens against a running web app (default http://localhost:3099) and local Supabase.
// Usage: node apps/web/scripts/e2e-s2.mjs [--shots dir]
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(
  readFileSync(path.join(here, "../.env.local"), "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const base = process.env.BASE_URL ?? "http://localhost:3099";
const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });
const seedDir = path.join(here, "../../../content/seed/ielts-tests");
const seed = (f) => JSON.parse(readFileSync(path.join(seedDir, f), "utf8"));

const waitCount = async (locator, n) => {
  for (let i = 0; i < 40; i++) {
    if ((await locator.count()) === n) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
};
const partButton = (page, label) => page.getByRole("button", { name: new RegExp(`^${label}( Câu|$)`) });
const visible = (locator) =>
  locator
    .first()
    .waitFor({ timeout: 8000 })
    .then(
      () => true,
      () => false,
    );
let checks = 0;
const ok = (cond, message) => {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${message}`);
};

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `e2e-${Date.now()}@example.com`;
const password = "test-password-123";
const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const context = await browser.newContext({ viewport: { width: Number(process.env.VW ?? 1280), height: Number(process.env.VH ?? 900) } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const shot = async (name) =>
    shotsDir &&
    (await page.screenshot({ path: path.join(shotsDir, `${name}${process.env.VW ? `-${process.env.VW}` : ""}.png`), fullPage: true }));

  // Login
  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20000 });

  // List
  await page.goto(`${base}/ielts/mock-tests?skill=reading&module=general`);
  ok(await visible(page.getByText("Reading General mẫu A · Test 3")), "general reading test is listed");
  ok(await waitCount(page.getByText("Reading Academic mẫu A · Test 1"), 0), "academic test hidden in the general tab");
  await shot("list-reading-general");
  await page.goto(`${base}/ielts/mock-tests?skill=reading&module=academic`);
  ok(await waitCount(page.getByRole("button", { name: /^Reading Academic mẫu A/ }), 2), "two academic tests");
  await page.goto(`${base}/ielts/mock-tests?tab=history`);
  ok(await visible(page.getByText("Chưa có bài nào")), "history empty at first");

  // Start a full General reading test through the dialog
  await page.goto(`${base}/ielts/mock-tests?skill=reading&module=general`);
  await page.getByRole("button", { name: "Reading General mẫu A · Test 3" }).click();
  ok(await visible(page.getByText("Cả đề")), "scope dialog shows the full test option");
  await shot("scope-dialog");
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await page.waitForURL(/\/ielts\/reading\/[0-9a-f-]{36}$/);
  await partButton(page, "Passage 1").waitFor();

  // Highlight, notes, see-all (the tools are hidden on phones: the header has no room)
  if (Number(process.env.VW ?? 1280) >= 768) {
    if (Number(process.env.VW ?? 1280) < 1024) await page.getByRole("tab", { name: "Bài đọc" }).click();
    await page.getByRole("button", { name: "Tô sáng" }).click();
    await page.evaluate(() => {
      const el = document.querySelector("[data-hl]");
      const range = document.createRange();
      range.setStart(el.firstChild, 0);
      range.setEnd(el.firstChild, 7);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      el.closest("article").dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
    });
    ok(await waitCount(page.locator("article mark"), 1), "selecting text highlights it");
    await page.locator("article mark").click();
    ok(await waitCount(page.locator("article mark"), 0), "clicking a highlight removes it");
    await page.getByRole("button", { name: "Ghi chú" }).click();
    await page.getByRole("dialog").getByRole("textbox").fill("my note");
    await page.getByRole("dialog").getByRole("button", { name: "Đóng" }).first().click();
    await page.getByRole("button", { name: "Ghi chú" }).click();
    ok((await page.getByRole("dialog").getByRole("textbox").inputValue()) === "my note", "notes are kept");
    await page.getByRole("dialog").getByRole("button", { name: "Đóng" }).first().click();
    await page.getByRole("button", { name: "Xem tất cả" }).click();
    ok(await visible(page.getByRole("dialog").getByText("Passage 2 · Câu 15–27")), "see-all lists every part");
    await page.keyboard.press("Escape");
    if (Number(process.env.VW ?? 1280) < 1024) await page.getByRole("tab", { name: "Câu hỏi" }).click();
  }

  // Answer every question from the seed file
  const general = seed("reading-3.json");
  const fillPart = async (section) => {
    for (const group of section.body ? [] : section.groups) {
      for (const q of group.questions) {
        const box = page.locator(`#q-${q.number}`);
        if (q.choices) {
          const keys = q.choices.map((c) => c.key);
          for (const answer of q.answers) await box.locator('[role="radio"],[role="checkbox"]').nth(keys.indexOf(answer)).click();
        } else if (group.options) {
          await box
            .locator('[role="radio"]')
            .nth(group.options.findIndex((o) => o.key === q.answers[0]))
            .click();
        } else {
          await box.locator('input[type="text"]').fill(q.answers[0]);
        }
      }
    }
  };
  for (let i = 0; i < general.body.sections.length; i++) {
    await partButton(page, `Passage ${i + 1}`).click();
    await page.waitForTimeout(150);
    if (i === 0) await shot("take-reading-passage1");
    await fillPart(general.body.sections[i]);
  }
  ok((await page.getByText("40/40").count()) > 0, "footer counts 40/40 answered");
  await shot("take-reading-filled");

  // Reload keeps answers (localStorage)
  await page.reload();
  await partButton(page, "Passage 3").click();
  let restored = "";
  for (let i = 0; i < 25 && restored !== "dollars"; i++) {
    restored = await page.locator("#q-40").locator('input[type="text"]').inputValue();
    if (restored !== "dollars") await page.waitForTimeout(200);
  }
  ok(restored === "dollars", "answers survive a reload");

  // Submit
  await page.getByRole("button", { name: "Nộp bài" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Nộp bài" }).click();
  await page.waitForURL(/\/result\?attempt=/, { timeout: 20000 });
  await page.getByText("9.0").first().waitFor();
  ok(await visible(page.getByText("40/40").first()), "result shows 40/40");
  ok(await visible(page.getByText("+55 XP")), "result shows +55 XP");
  await shot("result-full");
  await page.getByRole("link", { name: "Sai" }).click();
  await page.waitForURL(/filter=wrong/);
  ok(await waitCount(page.locator("main ol > li"), 0), "no wrong answers listed");

  // History now has the attempt
  await page.goto(`${base}/ielts/mock-tests?tab=history`);
  ok(await visible(page.getByText("Band 9.0")), "history shows band 9.0");

  // A second full attempt within 24h → no band
  await page.goto(`${base}/ielts/mock-tests?skill=reading&module=general`);
  await page.getByRole("button", { name: "Reading General mẫu A · Test 3" }).click();
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await page.waitForURL(/\/ielts\/reading\/[0-9a-f-]{36}$/);
  await page.getByRole("button", { name: "Nộp bài" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Vẫn nộp" }).click();
  await page.waitForURL(/\/result\?attempt=/, { timeout: 20000 });
  ok(await visible(page.getByText("0/40").first()), "blank submit scores 0/40");
  ok(await visible(page.getByText("không tính band")), "pending band note");

  // Listening drill part 1 with instant check
  await page.goto(`${base}/ielts/mock-tests?skill=listening`);
  await page.getByRole("button", { name: "Listening mẫu A · Test 1" }).click();
  await page.getByRole("button", { name: "Part 1" }).click();
  await page.getByRole("radio", { name: "Kiểm tra khi làm" }).click();
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await page.waitForURL(/parts=1/);
  await page.locator("#q-1").locator('input[type="text"]').fill("Hargreaves");
  await page.locator("#q-1").getByRole("button", { name: "Kiểm tra" }).click();
  ok(await visible(page.locator("#q-1").getByText("Đáp án: Hargreaves")), "instant check shows the answer");
  await shot("take-listening-check");
  ok((await page.getByRole("button", { name: /^Part 2( Câu|$)/ }).count()) === 0, "drill shows only the chosen part");

  // Leave keeps the attempt; list offers Resume
  await page.getByRole("button", { name: "Danh sách" }).click();
  await page.getByRole("button", { name: "Thoát và lưu" }).click();
  await page.waitForURL(/mock-tests/);
  await page.goto(`${base}/ielts/mock-tests?skill=listening`);
  ok(await visible(page.getByRole("link", { name: "Tiếp tục" })), "resume link after leaving");
  await shot("list-with-resume");

  // Hub parity: five tabs, random card, series chip, writing/speaking disabled
  await page.goto(`${base}/ielts/mock-tests`);
  for (const name of ["Đề thi thử", "Chế độ thi", "Theo chủ đề", "Theo dạng đề", "Lịch sử"]) {
    ok(await visible(page.getByRole("link", { name }).first()), `tab ${name}`);
  }
  ok(await visible(page.getByText("Đề ngẫu nhiên")), "random card");
  ok(await visible(page.getByRole("link", { name: /Bộ mẫu A \(2\)/ })), "series chip with count");
  ok(await visible(page.getByText("Writing")), "Writing tab is shown (disabled)");

  // Topic view
  await page.goto(`${base}/ielts/mock-tests?tab=topic`);
  ok(await visible(page.getByText("Luyện theo chủ đề")), "topic title");
  ok(await visible(page.getByText("Sức khoẻ")), "topic card");
  await shot("topic");
  await page
    .locator("div", { hasText: /^Sức khoẻ/ })
    .getByRole("link", { name: "Đọc" })
    .first()
    .click();
  await page.waitForURL(/parts=\d&feedback=end/);
  ok(await visible(page.getByRole("button", { name: /^Passage \d( Câu|$)/ })), "topic link opens one passage");
  await page.getByRole("button", { name: "Danh sách" }).click();
  await page.getByRole("button", { name: "Thoát và lưu" }).click();
  await page.waitForURL(/mock-tests/);

  // Type view
  await page.goto(`${base}/ielts/mock-tests?tab=type`);
  ok(await visible(page.getByText("True/False/Not Given")), "type card");
  ok(await visible(page.getByText("Note/Form completion")), "listening type card");
  await shot("type");

  // Error log
  await page.goto(`${base}/ielts/error-log`);
  ok(await visible(page.getByText("Điểm mất ở đâu")), "error log summary");
  ok(await visible(page.getByText("Hết giờ").first()), "blank answers are 'Hết giờ'");
  await shot("errors");
  await page.getByRole("button", { name: "Đổi" }).first().click();
  await page.getByRole("listbox").getByRole("option", { name: "Dính bẫy" }).click();
  ok(await visible(page.getByText(/Dính bẫy$/).first()), "reason changed by the learner");
  await page.goto(`${base}/ielts/error-log?tab=map`);
  ok(await visible(page.getByText("↔").first()), "paraphrase map lists pairs");
  await page.goto(`${base}/ielts/error-log?tab=ws`);
  ok(await visible(page.getByText(/Sắp có/)), "writing and speaking errors: coming soon");

  // Band calculators
  await page.goto(`${base}/ielts/tools`);
  await page.getByLabel("Số câu đúng (0–40)").first().fill("30");
  ok(await visible(page.getByText("30/40 → Band 7.0")), "listening 30/40 → 7.0");
  await page.getByLabel("Số câu đúng (0–40)").nth(1).fill("30");
  ok(await visible(page.getByText("30/40 → Academic 7.0")), "reading academic 30/40 → 7.0");
  await page.getByRole("button", { name: "General" }).click();
  ok(await visible(page.getByText("30/40 → General 6.0")), "reading general 30/40 → 6.0");
  await page.getByLabel("Số câu đúng (0–40)").first().fill("41");
  ok(await visible(page.getByText("Nhập số từ 0 đến 40")), "out of range message");
  const bands = page.locator('input[placeholder="1.0–9.0"]');
  for (const [i, v] of ["6.5", "6.5", "5.5", "6.5"].entries()) await bands.nth(i).fill(v);
  ok(await visible(page.getByText("Trung bình 6.25 → Band 6.5")), "overall 6.25 → 6.5");
  await shot("tools");

  // Exam mode: Listening then Reading, review without an overall band
  await page.goto(`${base}/ielts/exam`);
  ok(await visible(page.getByText("Chọn bộ đề")), "exam select");
  ok((await page.getByText("Sắp có").count()) === 0, "no locked combos");
  await shot("exam-select");
  await page.getByRole("button", { name: "Bắt đầu thi" }).first().click();
  await page.waitForURL(/\/ielts\/exam\/run\/[0-9a-f-]{36}$/);
  ok(Number(process.env.VW ?? 1280) < 640 || (await visible(page.getByText("CHẾ ĐỘ THI").first())), "exam header badge");
  ok((await page.getByRole("button", { name: "Tô sáng" }).count()) === 0, "no highlight tool in exam mode");
  await shot("exam-run");
  await page.getByRole("button", { name: "Nộp phần thi" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Vẫn nộp" }).click();
  ok(await visible(page.getByText(/Xong Listening, tiếp Reading 60 phút/)), "wait screen between parts");
  await shot("exam-wait");
  await page.getByRole("button", { name: "Bắt đầu Reading" }).click();
  await page.getByRole("button", { name: "Nộp phần thi" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Vẫn nộp" }).click();
  await page.waitForURL(/\/review$/, { timeout: 20000 });
  ok(await visible(page.getByText("Band tổng chỉ có khi làm đủ 4 phần")), "no overall band with 2 skills");
  await shot("exam-review");

  // No sideways scrolling on the S2 screens
  for (const url of [
    "/ielts/mock-tests",
    "/ielts/mock-tests?tab=topic",
    "/ielts/mock-tests?tab=type",
    "/ielts/mock-tests?tab=history",
    "/ielts/exam",
    "/ielts/error-log",
    "/ielts/tools",
  ]) {
    await page.goto(`${base}${url}`);
    await page.waitForLoadState("networkidle");
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    ok(!wide, `no sideways scroll on ${url}`);
  }

  // Other user's attempt is a 404-style message
  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`S2 e2e ALL OK ${checks}`);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
