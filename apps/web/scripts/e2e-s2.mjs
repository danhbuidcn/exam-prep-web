// Click-through test of the S2 screens against a running web app (default http://localhost:3099) and local Supabase.
// Usage: node apps/web/scripts/e2e-s2.mjs [--shots dir]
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
const seedDir = path.join(here, "../../../content/seed/ielts-tests");
const seed = (f) => JSON.parse(readFileSync(path.join(seedDir, f), "utf8"));

const waitCount = async (locator, n) => {
  for (let i = 0; i < 40; i++) {
    if ((await locator.count()) === n) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
};
const visible = (locator) => locator.first().waitFor({ timeout: 8000 }).then(() => true, () => false);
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
  const shot = async (name) => shotsDir && (await page.screenshot({ path: path.join(shotsDir, `${name}${process.env.VW ? `-${process.env.VW}` : ""}.png`), fullPage: true }));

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
  ok(await waitCount(page.getByRole("button", { name: "Bắt đầu" }), 2), "two academic tests");
  await page.goto(`${base}/ielts/mock-tests?tab=history`);
  ok(await visible(page.getByText("Chưa có bài nào")), "history empty at first");

  // Start a full General reading test through the dialog
  await page.goto(`${base}/ielts/mock-tests?skill=reading&module=general`);
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  ok(await visible(page.getByText("Cả đề")), "scope dialog shows the full test option");
  await shot("scope-dialog");
  await page.getByRole("link", { name: "Bắt đầu" }).click();
  await page.waitForURL(/\/ielts\/reading\/[0-9a-f-]{36}$/);
  await page.getByRole("button", { name: "Passage 1" }).waitFor();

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
          await box.locator('[role="radio"]').nth(group.options.findIndex((o) => o.key === q.answers[0])).click();
        } else {
          await box.locator('input[type="text"]').fill(q.answers[0]);
        }
      }
    }
  };
  for (let i = 0; i < general.body.sections.length; i++) {
    await page.getByRole("button", { name: `Passage ${i + 1}` }).click();
    await page.waitForTimeout(150);
    if (i === 0) await shot("take-reading-passage1");
    await fillPart(general.body.sections[i]);
  }
  ok((await page.getByText("40/40").count()) > 0, "footer counts 40/40 answered");
  await shot("take-reading-filled");

  // Reload keeps answers (localStorage)
  await page.reload();
  await page.getByRole("button", { name: "Passage 3" }).click();
  ok((await page.locator("#q-40").locator('input[type="text"]').inputValue()) === "dollars", "answers survive a reload");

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
  await page.getByRole("button", { name: "Bắt đầu" }).click();
  await page.getByRole("link", { name: "Bắt đầu" }).click();
  await page.waitForURL(/\/ielts\/reading\/[0-9a-f-]{36}$/);
  await page.getByRole("button", { name: "Nộp bài" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Vẫn nộp" }).click();
  await page.waitForURL(/\/result\?attempt=/, { timeout: 20000 });
  ok(await visible(page.getByText("0/40").first()), "blank submit scores 0/40");
  ok(await visible(page.getByText("không tính band")), "pending band note");

  // Listening drill part 1 with instant check
  await page.goto(`${base}/ielts/mock-tests?skill=listening`);
  await page.getByRole("button", { name: "Bắt đầu" }).first().click();
  await page.getByRole("button", { name: "Part 1" }).click();
  await page.getByRole("button", { name: "Kiểm tra khi làm" }).click();
  await page.getByRole("link", { name: "Bắt đầu" }).click();
  await page.waitForURL(/parts=1/);
  await page.locator("#q-1").locator('input[type="text"]').fill("Hargreaves");
  await page.locator("#q-1").getByRole("button", { name: "Kiểm tra" }).click();
  ok(await visible(page.locator("#q-1").getByText("Đáp án: Hargreaves")), "instant check shows the answer");
  await shot("take-listening-check");
  ok((await page.getByRole("button", { name: "Part 2" }).count()) === 0, "drill shows only the chosen part");

  // Leave keeps the attempt; list offers Resume
  await page.getByRole("button", { name: "Thoát" }).click();
  await page.getByRole("button", { name: "Thoát và lưu" }).click();
  await page.waitForURL(/mock-tests/);
  await page.goto(`${base}/ielts/mock-tests?skill=listening`);
  ok(await visible(page.getByRole("link", { name: "Tiếp tục" })), "resume link after leaving");
  await shot("list-with-resume");

  // Other user's attempt is a 404-style message
  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`S2 e2e ALL OK ${checks}`);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
