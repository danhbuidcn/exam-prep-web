// Screenshots of main screens at 3 device widths x light/dark. Usage: node apps/web/scripts/ui-shots.mjs <dir>
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3099";
const dir = process.argv[2] ?? "/tmp/ui-shots";
mkdirSync(dir, { recursive: true });
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `ui-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);
const routes = { dashboard: "/ielts/dashboard", settings: "/settings", account: "/account", tools: "/ielts/tools", errorlog: "/ielts/error-log", exam: "/ielts/exam", mocktests: "/ielts/mock-tests" };
const sizes = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const theme of ["light", "dark"]) {
    for (const [device, [width, height]] of Object.entries(sizes)) {
      const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
      const page = await context.newPage();
      await page.goto(`${base}/login`);
      await page.fill('input[type="email"]', email);
      await page.fill('input[type="password"]', "test-password-123");
      await page.click('button[type="submit"]');
      await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 20000 });
      for (const [name, route] of Object.entries(routes)) {
        await page.goto(`${base}${route}`);
        await page.waitForLoadState("networkidle");
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
        await page.screenshot({ path: path.join(dir, `${name}-${device}-${theme}.png`), fullPage: true });
        if (overflow) console.log(`OVERFLOW ${name} ${device} ${theme}`);
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
console.log("done");
