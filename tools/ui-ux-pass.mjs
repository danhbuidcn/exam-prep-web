// UI/UX sweep of the `(app)` screens (Q36b): every route at 390 / 768 / 1440 / 1920 (light) and 390 / 1440 (dark).
// Flags: HTTP error, page error, horizontal overflow, leftover "Sắp có", "undefined"/"NaN" in text, content narrower than half the
// space beside the sidebar (wide screens), a nearly empty page. Usage: node tools/ui-ux-pass.mjs <out-dir> [route-filter]
// Needs: local Supabase + the web app on BASE_URL (default http://localhost:3099).
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(readFileSync("apps/web/.env.local", "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3099";
const out = process.argv[2] ?? "/tmp/ui-ux-pass";
const only = process.argv[3];
mkdirSync(out, { recursive: true });
const routes = [
  "/ielts/plan/today", "/ielts/plan", "/ielts/plan/week", "/ielts/plan/pace", "/ielts/practice", "/ielts/me", "/ielts/dashboard", "/ielts/stats",
  "/ielts/dashboard/notifications", "/ielts/vocab", "/ielts/grammar", "/ielts/grammar/check", "/ielts/grammar/mistakes", "/ielts/dictation",
  "/ielts/pronunciation", "/ielts/pronunciation/sounds", "/ielts/shadowing", "/ielts/lessons", "/ielts/samples", "/ielts/exam", "/ielts/mock-tests",
  "/ielts/error-log", "/ielts/tools", "/ielts/tools/writing", "/ielts/tutor", "/ielts/feedback", "/ielts/diagnostic", "/account", "/settings", "/guide", "/guide/faq",
  "/ielts/impromptu", "/ielts/impromptu/history",
].filter((r) => !only || r.includes(only));
const runs = [[390, 844, "light"], [768, 1024, "light"], [1440, 900, "light"], [1920, 1080, "light"], [390, 844, "dark"], [1440, 900, "dark"]];
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `uxpass-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const findings = [];
try {
  for (const [width, height, theme] of runs) {
    const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 120)));
    await page.goto(`${base}/login`);
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', "test-password-123");
    await page.click('button[type="submit"]');
    await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
    for (const route of routes) {
      errors.length = 0;
      const tag = `${route} ${width}/${theme}`;
      const flag = (kind, note = "") => findings.push({ route, size: `${width}`, theme, kind, note });
      try {
        const res = await page.goto(`${base}${route}`, { waitUntil: "load", timeout: 60000 });
        await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
        if (!res || res.status() >= 400) flag("http", String(res?.status()));
        const m = await page.evaluate(() => {
          const main = document.querySelector("main") ?? document.body;
          const box = main.getBoundingClientRect();
          const rights = [...main.querySelectorAll("*")].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; }).map((el) => el.getBoundingClientRect().right);
          const text = main.innerText;
          return {
            overflow: document.documentElement.scrollWidth - innerWidth,
            used: Math.max(0, ...rights) - box.left,
            avail: box.width,
            height: document.documentElement.scrollHeight,
            soon: /Sắp có|Coming soon/.test(text),
            bad: /\bundefined\b|\bNaN\b|\[object /.test(text),
            chars: text.trim().length,
          };
        });
        if (m.overflow > 1) flag("overflow", `+${m.overflow}px`);
        if (m.soon) flag("soon");
        if (m.bad) flag("bad-text");
        if (width >= 1024 && m.used < m.avail * 0.5) flag("narrow", `${Math.round(m.used)}/${Math.round(m.avail)}px`);
        if (m.chars < 40) flag("empty", `${m.chars} chars`);
        for (const e of errors) flag("page-error", e);
        if (width === 1440 || width === 1920 || (width === 390 && theme === "dark")) await page.screenshot({ path: path.join(out, `${route.replace(/\W+/g, "_")}-${width}-${theme}.png`) });
      } catch (e) {
        flag("load-failed", String(e).slice(0, 100));
      }
      process.stdout.write(".");
    }
    await context.close();
  }
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
writeFileSync(path.join(out, "findings.json"), JSON.stringify(findings, null, 1));
console.log(`\n${findings.length} findings`);
for (const f of findings) console.log(`${f.kind.padEnd(11)} ${f.route} ${f.size}/${f.theme} ${f.note}`);
