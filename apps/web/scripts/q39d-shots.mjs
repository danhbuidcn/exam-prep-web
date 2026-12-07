// Q39d: shots + overflow/console check of Vocab, Exam, Mock tests at 390/768/1440/1920 x light/dark. Usage: BASE_URL=... node apps/web/scripts/q39d-shots.mjs <dir>
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://127.0.0.1:3002";
const dir = process.argv[2] ?? "/tmp/q39d-shots";
mkdirSync(dir, { recursive: true });
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `q39d-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);
const routes = { vocab: "/ielts/vocab", "vocab-filter": "/ielts/vocab?cefr=A2", exam: "/ielts/exam", mocktests: "/ielts/mock-tests", "mocktests-listening": "/ielts/mock-tests?skill=listening" };
const sizes = { 390: 844, 768: 1024, 1440: 900, 1920: 1080 };
const browser = await chromium.launch({ channel: "chrome", headless: true });
let problems = 0;
try {
  for (const theme of ["light", "dark"]) {
    for (const [width, height] of Object.entries(sizes)) {
      const context = await browser.newContext({ viewport: { width: Number(width), height }, colorScheme: theme });
      const page = await context.newPage();
      const errors = [];
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
      page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
      await page.goto(`${base}/login`);
      await page.fill('input[type="email"]', email);
      await page.fill('input[type="password"]', "test-password-123");
      await page.click('button[type="submit"]');
      await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
      for (const [name, route] of Object.entries(routes)) {
        await page.goto(`${base}${route}`, { timeout: 90000 });
        await page.waitForLoadState("networkidle");
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
        await page.screenshot({ path: path.join(dir, `q39d-${name}-${width}-${theme}.png`), fullPage: false });
        if (overflow) { problems++; console.log(`OVERFLOW ${name} ${width} ${theme}`); }
      }
      if (errors.length) { problems++; console.log(`CONSOLE ${width} ${theme}: ${[...new Set(errors)].join(" | ")}`); }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
console.log(problems ? `${problems} problems` : "OK: no overflow, no console errors");
