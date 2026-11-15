// Measures click -> first visible DOM change ("feedback") and click -> last change ("settled") for the main nav links and the start-test flow.
// Usage: BASE_URL=http://localhost:3101 node apps/web/scripts/perf-buttons.mjs  (needs local Supabase + a running web app; creates a throwaway user)
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3101";
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `perf-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);

const browser = await chromium.launch({ channel: "chrome", headless: true });
const rows = [];
try {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', "test-password-123");
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20000 });

  // Click `locator`; return ms to first DOM mutation (feedback) and ms to last mutation before 500 ms of quiet (settled).
  const measure = async (name, click, done) => {
    await page.evaluate(() => {
      window.__m = [];
      window.__mo?.disconnect();
      window.__mo = new MutationObserver(() => window.__m.push(performance.now()));
      window.__mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
    });
    const t0 = await page.evaluate(() => performance.now());
    await click();
    await done();
    await page.waitForTimeout(500);
    const m = await page.evaluate(() => window.__m);
    const after = m.filter((x) => x >= t0);
    rows.push({ name, feedback: Math.round((after[0] ?? t0) - t0), settled: Math.round((after.at(-1) ?? t0) - t0) });
  };

  const hrefs = await (async () => {
    await page.goto(`${base}/ielts/dashboard`);
    await page.waitForSelector("nav a[href]");
    return page.$$eval("nav[aria-label] a[href^='/ielts/']", (as) => [...new Set(as.map((a) => a.getAttribute("href")))]);
  })();
  for (const pass of [1, 2]) {
    for (const href of hrefs) {
      await page.goto(`${base}/ielts/dashboard`);
      await page.waitForSelector("nav a[href]");
      await page.waitForTimeout(300);
      await measure(`${pass === 1 ? "cold" : "warm"} link ${href}`, () => page.locator(`nav[aria-label] a[href="${href}"]`).first().click(), () => page.waitForURL((u) => u.pathname === href || u.pathname.startsWith(href), { timeout: 30000 }));
    }
  }
  // Start-test flow: mock test card -> dialog -> Bắt đầu -> taker.
  for (const pass of [1]) {
    await page.goto(`${base}/ielts/mock-tests?skill=reading&module=general`);
    const card = page.locator("button", { hasText: "Reading General" }).first();
    await card.waitFor({ timeout: 8000 }).catch(async () => { throw new Error(page.url() + " :: " + (await page.locator("main").innerText()).slice(0, 400)); });
    await measure(`pass${pass} open test card`, () => card.click(), () => page.getByRole("link", { name: "Bắt đầu" }).waitFor());
    await measure(`pass${pass} start test`, () => page.getByRole("link", { name: "Bắt đầu" }).click(), () => page.waitForURL(/\/ielts\/reading\/[0-9a-f-]{36}$/, { timeout: 30000 }).then(() => page.getByRole("button", { name: /^Passage 1 Câu/ }).waitFor()));
  }
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
console.log("name\tfeedback_ms\tsettled_ms");
for (const r of rows) console.log(`${r.name}\t${r.feedback}\t${r.settled}`);
