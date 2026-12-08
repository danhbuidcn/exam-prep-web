// Mockup ↔ web side by side: every route below is opened in the mockup (docs/specs/design/demo, same path as a hash)
// and in the web app (a fresh signed-in user), and both shots are joined into one JPEG: mockup left, web right.
// Usage: node tools/mockup-vs-web.mjs [out-dir] [route-filter] ; env BASE_URL (default http://localhost:3002), SIZES (default 1440x900,390x844)
// Needs: local Supabase + the web app on BASE_URL, apps/web/.env.local, local Chrome.
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(path.resolve("apps/web/package.json"));
const { chromium } = require("playwright-core");
const { createClient } = require("@supabase/supabase-js");

const env = Object.fromEntries(readFileSync("apps/web/.env.local", "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3002";
const out = process.argv[2] ?? "docs/reviews/2026-12-08-mockup-web";
const only = process.argv[3];
const sizes = (process.env.SIZES ?? "1440x900,390x844").split(",").map((s) => s.split("x").map(Number));
const mockup = pathToFileURL(path.resolve("docs/specs/design/demo/index.html")).href;
export const ROUTES = [
  "/ielts/plan/today", "/ielts/plan", "/ielts/plan/week", "/ielts/plan/pace", "/ielts/practice", "/ielts/me", "/ielts/dashboard", "/ielts/stats",
  "/ielts/dashboard/notifications", "/ielts/vocab", "/ielts/grammar", "/ielts/grammar/check", "/ielts/grammar/mistakes", "/ielts/dictation",
  "/ielts/pronunciation", "/ielts/pronunciation/sounds", "/ielts/shadowing", "/ielts/lessons", "/ielts/samples", "/ielts/exam", "/ielts/mock-tests",
  "/ielts/error-log", "/ielts/tools", "/ielts/tools/writing", "/ielts/tutor", "/ielts/feedback", "/account", "/settings", "/guide",
  "/ielts/impromptu",
].filter((r) => !only || r.includes(only));
mkdirSync(out, { recursive: true });

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `mvw-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString(), display_name: "An" }).eq("user_id", created.user.id);
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const [w, h] of sizes) {
    const device = w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop";
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const web = await ctx.newPage();
    const mock = await ctx.newPage();
    const join = await ctx.newPage();
    await web.goto(`${base}/login`);
    await web.fill('input[type="email"]', email);
    await web.fill('input[type="password"]', "test-password-123");
    await web.click('button[type="submit"]');
    await web.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
    for (const route of ROUTES) {
      const name = `${route.replace(/^\//, "").replace(/\//g, "-")}-${w}`;
      try {
        await mock.goto(`${mockup}#${route}?d=${device}&t=light&shot=1`);
        await mock.reload();
        await mock.waitForTimeout(500);
        const a = await mock.screenshot({ type: "jpeg", quality: 70 });
        await web.goto(base + route, { timeout: 90000 });
        await web.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
        await web.waitForTimeout(800);
        const b = await web.screenshot({ type: "jpeg", quality: 70 });
        await join.setViewportSize({ width: w * 2 + 24, height: h + 28 });
        const img = (buf, label) => `<figure><figcaption>${label}</figcaption><img src="data:image/jpeg;base64,${buf.toString("base64")}"></figure>`;
        await join.setContent(`<style>body{margin:0;display:flex;gap:24px;background:#888;font:600 14px sans-serif}figure{margin:0}figcaption{height:28px;line-height:28px;padding-left:8px;color:#fff}img{display:block;width:${w}px}</style>${img(a, `MOCKUP ${route}`)}${img(b, `WEB ${route}`)}`);
        await join.screenshot({ path: path.join(out, `${name}.jpg`), type: "jpeg", quality: 70 });
        console.log("ok", name);
      } catch (e) {
        console.log("fail", name, String(e).slice(0, 140));
      }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
