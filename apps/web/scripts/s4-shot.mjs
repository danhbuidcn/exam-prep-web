// Screenshots of S4 pages at 390 / 768 / 1440 px against a running app (BASE_URL, default http://localhost:3104), local Supabase.
// Logs in as a fixed local test user (created on first run). Also prints page errors.
// Usage: [ENV_FILE=..] node apps/web/scripts/s4-shot.mjs <outDir> /ielts/feedback ...  [--dark] [--only 390]
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(process.env.ENV_FILE ?? path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3104";
const args = process.argv.slice(2);
const dark = args.includes("--dark");
const only = args.includes("--only") ? Number(args[args.indexOf("--only") + 1]) : null;
const [outDir, ...urls] = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--only");
mkdirSync(outDir, { recursive: true });

const email = "s4-shots@example.com";
const password = "test-password-123";
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data: created } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (created?.user) await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);
const { data: users } = await admin.auth.admin.listUsers();
const user = users.users.find((u) => u.email === email);
await admin.from("user_settings").update({ theme: dark ? "dark" : "light" }).eq("user_id", user.id);

const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
try {
  for (const width of only ? [only] : [390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 } });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(`pageerror ${width}: ${e.message}`));
    await page.goto(`${base}/login`);
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await page.keyboard.press("Enter");
    await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
    for (const url of urls) {
      await page.goto(`${base}${url}`, { waitUntil: "networkidle", timeout: 60000 });
      const name = url.replace(/^\//, "").replace(/[^a-z0-9]+/gi, "-") || "home";
      const file = path.join(outDir, `${name}-${width}${dark ? "-dark" : ""}.png`);
      await page.screenshot({ path: file, fullPage: true });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      console.log(`${file}${overflow > 0 ? ` · HORIZONTAL OVERFLOW ${overflow}px` : ""}`);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
