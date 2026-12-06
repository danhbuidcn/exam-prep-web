// Every grammar topic has lessons: no "Sắp có" on the overview, each topic page lists a lesson and its first lesson opens.
// Usage: node apps/web/scripts/e2e-grammar-topics.mjs   (web on BASE_URL, default http://localhost:3099; local Supabase seeded)
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3099";
const catalog = JSON.parse(readFileSync(path.join(here, "../../../content/seed/grammar/tiers.json"), "utf8"));
const topics = catalog.tiers.flatMap((t) => t.topics);
const total = topics.reduce((n, t) => n + t.lessons, 0);
const ok = (cond, message) => { if (!cond) throw new Error(`FAILED: ${message}`); };

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `e2e-gt-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  page.setDefaultTimeout(Number(process.env.E2E_TIMEOUT ?? 60000));
  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', "test-password-123");
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"));

  await page.goto(`${base}/ielts/grammar`);
  await page.getByText(`0/${total} bài đã xong`).first().waitFor();
  ok((await page.getByText("Sắp có").count()) === 0, "no 'Sắp có' on the grammar overview");
  for (const t of topics) {
    ok(t.lessons > 0, `${t.slug} has lessons in tiers.json`);
    await page.goto(`${base}/ielts/grammar/${t.slug}`);
    await page.locator(`a[href="/ielts/grammar/${t.slug}/1"]`).waitFor();
    ok((await page.getByText("Sắp có").count()) === 0, `no 'Sắp có' on ${t.slug}`);
  }
  for (const slug of ["future", "relative", "cleft", "hedging"]) {
    await page.goto(`${base}/ielts/grammar/${slug}/1`);
    await page.getByRole("radio", { name: "Cả bài" }).click();
    await page.getByText("A.", { exact: false }).first().waitFor();
  }
  console.log(`OK: ${topics.length} topics, ${total} lessons, no "Sắp có"`);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
