// Click-through test of Q36 (grammar lesson as cards): intro → teach → mistake → tap question (feedback, Next locked until answered) → recap → explain → done; "Cả bài" still shows the full text.
// Usage: node apps/web/scripts/e2e-cards.mjs [--shots dir]   (web on BASE_URL, default http://localhost:3099; local Supabase seeded)   VW=390 VH=844 for a phone run, DARK=1 for dark mode
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]));
const base = process.env.BASE_URL ?? "http://localhost:3099";
const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });
const dark = process.env.DARK === "1";
const vw = Number(process.env.VW ?? 1440);
let checks = 0;
const ok = (cond, message) => { checks += 1; if (!cond) throw new Error(`FAILED: ${message}`); };

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `e2e-cards-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
for (const [table, patch] of [["profiles", { onboarded_at: new Date().toISOString() }], ["user_settings", { theme: dark ? "dark" : "light" }]]) {
  const { error: setupError } = await admin.from(table).update(patch).eq("user_id", created.user.id);
  if (setupError) throw setupError;
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const context = await browser.newContext({ viewport: { width: vw, height: Number(process.env.VH ?? 900) }, colorScheme: dark ? "dark" : "light" });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const suffix = `${vw}${dark ? "-dark" : ""}`;
  const shot = async (name) => shotsDir && (await page.waitForTimeout(450), await page.screenshot({ path: path.join(shotsDir, `cards-${name}-${suffix}.png`) }));
  const noSideScroll = async (where) => ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${where}: no horizontal overflow`);
  const next = () => page.getByRole("button", { name: /^(Bắt đầu|Tiếp|Hoàn thành)$/ });

  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', "test-password-123");
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"));

  await page.goto(`${base}/ielts/grammar/present-simple/1`);
  await page.getByText(/^Thẻ 1\/\d+$/).waitFor();
  const total = Number((await page.getByText(/^Thẻ 1\/\d+$/).textContent()).split("/")[1]);
  ok(total >= 7 && total <= 14, `lesson is ${total} cards`);
  ok((await page.getByText(/khoảng \d+ phút/).textContent()).match(/\d+/g).at(-1) <= 10, "lesson takes at most 10 minutes");
  await noSideScroll("intro");
  await shot("1-intro");

  await next().click(); // → teach
  await page.getByText(`Thẻ 2/${total}`).waitFor();
  await page.getByRole("heading", { level: 2 }).first().waitFor();
  await noSideScroll("teach");
  await shot("2-teach");
  await next().click(); // → mistake
  await page.getByText("Đừng nhầm").waitFor();
  await shot("3-mistake");
  await next().click(); // → check
  await page.getByText("Chạm để trả lời").waitFor();
  ok(await next().isDisabled(), "Next is locked until a tap");
  const options = page.locator("section button").filter({ hasText: /^[AB]/ });
  ok((await options.count()) === 2, "two options");
  for (let i = 0; i < 2; i++) await options.nth(i).click({ trial: true });
  await options.nth(1).click(); // the second option is the wrong one on the first check
  await page.getByText("Chưa đúng.").waitFor();
  ok(!(await next().isDisabled()), "Next opens after a tap");
  ok((await options.first().isDisabled()), "options lock after the tap");
  await shot("4-wrong");

  // Back keeps the answer; forward again, then walk to the end.
  await page.getByRole("button", { name: "Quay lại" }).click();
  await page.getByText("Đừng nhầm").waitFor();
  await next().click();
  await page.getByText("Chưa đúng.").waitFor();
  for (let guard = 0; guard < total; guard++) {
    if (await page.getByText("Giảng lại cho mình").count()) break;
    if (await page.getByText("Chạm để trả lời").count() && (await next().isDisabled())) await page.locator("section button").filter({ hasText: /^[AB]/ }).first().click();
    if (await page.getByText("Nhớ 3 ý").count()) { await noSideScroll("recap"); await shot("5-recap"); }
    await next().click();
  }
  await page.getByText("Giảng lại cho mình").waitFor();
  await page.fill("textarea", "Dùng khi nói việc làm đều đặn.");
  await noSideScroll("explain");
  await shot("6-explain");
  await next().click(); // Hoàn thành
  await page.getByText("Xong bài rồi!").waitFor();
  await page.getByText(/Luyện bài này|Practise this lesson/).first().waitFor();
  await noSideScroll("done");
  await shot("7-done");

  await page.getByRole("radio", { name: "Cả bài" }).click();
  await page.getByText(/^A\./).first().waitFor();
  ok((await page.getByText(/^Thẻ \d+\/\d+$/).count()) === 0, "full view has no card bar");
  await shot("8-full");
  ok(errors.length === 0, `no page or console errors: ${errors.join(" | ")}`);
  console.log(`OK: ${checks} checks, ${total} cards (${vw}px${dark ? " dark" : ""})`);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
