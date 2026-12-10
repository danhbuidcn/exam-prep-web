// Browser test for Q38 (AI speaking examiner room) against a running app started with AI_PROVIDER=fake SPEECH_FIXTURE=1.
// Throwaway user → Speaking list shows the entry card → quick round: 3 questions (record with Chrome's fake microphone, grade, next) → result.
// Usage: node tools/speaking-exam-e2e.mjs [--base http://localhost:3012] [--out /tmp/speaking-exam] [--mode quick|full]
// Needs NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(import.meta.url);
const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) {
    try {
      return require(id);
    } catch {
      /* try next */
    }
  }
  console.error("playwright-core not found");
  process.exit(2);
})();
const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = flag("--base", "http://localhost:3012");
const outDir = flag("--out", "/tmp/speaking-exam");
const mode = flag("--mode", "quick");
const { NEXT_PUBLIC_SUPABASE_URL: sb, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !service) {
  console.error("Need the Supabase env vars");
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

let failures = 0;
const ok = (cond, message) => {
  if (!cond) failures++;
  console.log(`${cond ? "ok  " : "FAIL"} ${message}`);
};
const rest = (p, init = {}) =>
  fetch(`${sb}${p}`, {
    ...init,
    headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });

const email = `speak-exam-${randomUUID()}@example.com`;
const password = "speak-exam-password-1";
const created = await (
  await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })
).json();
const userId = created.id;
if (!userId) {
  console.error("could not create user", created);
  process.exit(2);
}
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, {
  method: "PATCH",
  body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Lan" }),
});

const browser = await pw.chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
try {
  for (const [device, [width, height], scheme] of [
    ["mobile", [390, 844], "light"],
    ["desktop", [1440, 900], "dark"],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      colorScheme: scheme,
      reducedMotion: "reduce",
      permissions: ["microphone"],
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => ok(false, `pageerror: ${e.message.slice(0, 120)}`));
    page.on("console", (m) => {
      if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) ok(false, `console.error: ${m.text().slice(0, 120)}`);
    });
    await page.goto(`${base}/login`);
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await page.keyboard.press("Enter");
    await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 90000 });

    await page.goto(`${base}/ielts/mock-tests?skill=speaking`);
    await page.waitForSelector('a[href="/ielts/speaking/exam?mode=quick"]', { timeout: 90000 });
    ok(true, `${device}: Speaking list has the AI room entry`);

    await page.goto(`${base}/ielts/speaking/exam?mode=${mode}`);
    await page.waitForSelector("nav[aria-label] span.rounded-full", { timeout: 60000 });
    const questions = await page.locator("nav[aria-label] span.rounded-full").count();
    ok(mode === "quick" ? questions === 3 : questions >= 5, `${device}: ${questions} questions in ${mode} mode`);
    for (let n = 1; n <= questions; n++) {
      const start = page.locator("button:has(svg.lucide-mic)").first();
      await start.waitFor({ timeout: 60000 });
      if (n === 1) await page.screenshot({ path: `${outDir}/${device}-ready.png` });
      await start.click();
      await page.waitForSelector("[role=timer]:has-text('/')", { timeout: 20000 });
      await page.waitForTimeout(1800);
      if (n === 1) await page.screenshot({ path: `${outDir}/${device}-rec.png` });
      await page.locator("button:has(svg.lucide-square)").click();
      await page.waitForSelector("[role=status]:has(.animate-spin)", { timeout: 5000 }).catch(() => {});
      await page.waitForSelector("text=/Nói lại thế này/", { timeout: 60000 });
      if (n === 1) {
        ok((await page.locator("b.text-primary-text").count()) >= 4, `${device}: four band cells shown`);
        await page.screenshot({ path: `${outDir}/${device}-feedback.png` });
      }
      await page.locator("button:has-text('Câu tiếp theo'), button:has-text('Xem kết quả cả bài')").click();
    }
    await page.waitForSelector("text=/Kết quả phòng thi Nói/", { timeout: 30000 });
    ok(/^\d\.\d$/.test((await page.locator("main p.text-4xl").innerText()).trim()), `${device}: overall band on the result`);
    ok((await page.locator("main ul li.rounded-2xl").count()) === questions, `${device}: one row per answer`);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${device}: no horizontal overflow`);
    await page.screenshot({ path: `${outDir}/${device}-result.png`, fullPage: true });
    await context.close();
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
console.log(failures ? `\n${failures} check(s) failed` : "\nall checks passed");
process.exit(failures ? 1 : 0);
