// Q36b: everything in Practice is open from the start: every grammar set and a not-yet-reached pronunciation step open for a brand-new learner;
// the Me page has one unread count. Usage: node apps/web/scripts/e2e-open-practice.mjs   (web on BASE_URL, default http://localhost:3099)
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3099";
let checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) throw new Error(`FAIL: ${msg}`); };
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `open-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', "test-password-123");
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });

  await page.goto(`${base}/ielts/grammar`);
  const tiers = await page.getByTestId("grammar-tier").count();
  ok(tiers >= 2, `grammar topics grouped by tier (${tiers} groups)`);
  ok((await page.getByText("Mở khi xong hết bài nguồn").count()) === 0, "no 'open after source lessons' lock text");
  const sets = page.locator('[data-testid="grammar-sets"] a[href^="/ielts/grammar/sets/"]');
  const setCount = await sets.count();
  ok(setCount > 0, `grammar sets are links (${setCount})`);
  const href = await sets.first().getAttribute("href");
  const res = await page.goto(`${base}${href}`);
  ok(res && res.status() < 400 && page.url().includes("/grammar/sets/"), `first set opens (${href})`);

  await page.goto(`${base}/ielts/pronunciation`);
  await page.locator("details[data-testid=pron-unit]").nth(1).evaluate((el) => { el.open = true; });
  const locked = page.locator('li[data-state="locked"] a').first();
  ok((await locked.count()) === 1, "a not-yet-reached pronunciation step is a link");
  const stepHref = await locked.getAttribute("href");
  await page.goto(`${base}${stepHref}`);
  ok(page.url().includes("/pronunciation/step/"), `locked step page stays open (${stepHref})`);

  await page.goto(`${base}/ielts/me`);
  ok((await page.locator("main .rounded-full:has-text('1')").count()) <= 1, "Me page: at most one unread badge in the page body");
  console.log(`e2e-open-practice OK (${checks} checks)`);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
