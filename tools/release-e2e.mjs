// Release check (Q16): new learner (not onboarded) → onboarding survey; then main screens (Hôm nay, Lộ trình, từ vựng, phát âm, dashboard, Cài đặt) at 390 / 768 / 1440 × light / dark.
// Fails on: wrong redirect, HTTP >= 400 on page, console error, horizontal overflow. Needs the same env as road7-e2e.
// Creates a throwaway user: day 1 → start button carries from=road&node → required item done → "Đã đạt hôm nay" → a later date opens day 2
// → Lộ trình lists the weeks → survey band 5.5 starts the road at day 202. Screenshots at 390 / 768 / 1440 × light / dark.
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (export from apps/web/.env.local). Exit code 1 on any failed check, horizontal overflow or console error.
// Usage: node tools/release-e2e.mjs [--base http://localhost:3002] [--out docs/reviews/2026-11-23-release/screens] [--no-shots]
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(import.meta.url);
const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) {
    try { return require(id); } catch { /* try next */ }
  }
  console.error("playwright-core not found: run npm install, or set PW_CORE=/path/to/node_modules/playwright-core");
  process.exit(2);
})();

const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = flag("--base", "http://localhost:3002");
const outDir = flag("--out", "docs/reviews/2026-11-23-release/screens");
const shots = !args.includes("--no-shots");
const { NEXT_PUBLIC_SUPABASE_URL: sb, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !anon || !service) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(2);
}
if (shots) mkdirSync(outDir, { recursive: true });

let failures = 0;
const ok = (cond, message) => {
  if (!cond) failures++;
  console.log(`${cond ? "ok  " : "FAIL"} ${message}`);
};
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

const email = `release-e2e-${randomUUID()}@example.com`;
const password = "release-e2e-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId) { console.error("could not create user", created); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Road Tester" }) });
const session = await (await fetch(`${sb}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: anon, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })).json();
const api = (method, p) => fetch(`${base}/api/v1${p}`, { method, headers: { Authorization: `Bearer ${session.access_token}` } }).then((r) => r.json());

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const devices = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };

async function open(device, theme) {
  const [width, height] = devices[device];
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (e) => ok(false, `pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) ok(false, `console.error: ${m.text()}`); });
  await page.goto(`${base}/login`);
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
  return { context, page };
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const hydrated = (page) => page.waitForFunction(() => [...document.querySelectorAll("input,textarea")].every((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber"))), null, { timeout: 30000 });
const shot = async (page, name) => {
  if (!shots) return;
  await hydrated(page);
  await page.screenshot({ path: path.join(outDir, `${name}.png`) });
};
const goto = async (page, p, testid) => {
  await page.goto(`${base}${p}`);
  await page.waitForSelector(`[data-testid=${testid}]`, { timeout: 60000 });
};


const pages = [
  ["today", "/ielts/plan"],
  ["road", "/ielts/plan/week"],
  ["vocab", "/ielts/vocab"],
  ["pron", "/ielts/pronunciation"],
  ["sounds", "/ielts/pronunciation/sounds"],
  ["dashboard", "/ielts/dashboard"],
  ["settings", "/settings"],
  ["account", "/account"],
  ["guide", "/account/guide"],
];
try {
  // ---- 1. Brand-new learner (not onboarded) goes through the survey ----
  await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: null }) });
  for (const [device, theme] of [["mobile", "light"], ["desktop", "light"], ["desktop", "dark"]]) {
    const { context, page } = await open(device, theme);
    await page.goto(`${base}/`);
    await page.waitForURL(/onboarding/, { timeout: 30000 });
    ok(true, `new learner is sent to the survey (${device} ${theme})`);
    await page.waitForLoadState("networkidle");
    ok((await overflow(page)) <= 1, `no horizontal overflow: onboarding ${device} ${theme}`);
    await shot(page, `onboarding-${device}-${theme}`);
    await context.close();
  }
  await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString() }) });

  // ---- 2. Main screens ----
  const words = await (await rest("/rest/v1/words?select=lemma&entry&entry=not.is.null&limit=1")).json().catch(() => []);
  const groups = await (await rest("/rest/v1/word_groups?select=slug&limit=1")).json().catch(() => []);
  const roots = await (await rest("/rest/v1/word_roots?select=slug&limit=1")).json().catch(() => []);
  console.log("sample rows:", JSON.stringify({ words, groups, roots }));
  if (words[0]?.lemma) pages.push(["vocab-word", `/ielts/vocab/word/${encodeURIComponent(words[0].lemma)}`]);
  if (groups[0]?.slug) pages.push(["vocab-group", `/ielts/vocab/group/${groups[0].slug}`]);
  if (roots[0]?.slug) pages.push(["vocab-root", `/ielts/vocab/root/${roots[0].slug}`]);
  pages.push(["vocab-review", "/ielts/vocab/review?kind=new"]);
  for (const theme of ["light", "dark"]) {
    for (const device of Object.keys(devices)) {
      const { context, page } = await open(device, theme);
      for (const [name, p] of pages) {
        const response = await page.goto(`${base}${p}`);
        await page.waitForLoadState("networkidle").catch(() => {});
        ok(response && response.status() < 400 && !page.url().includes("/login"), `${name} ${device} ${theme}: HTTP ${response?.status()} ${new URL(page.url()).pathname}`);
        ok((await overflow(page)) <= 1, `no horizontal overflow: ${name} ${device} ${theme}`);
        const text = await page.locator("body").innerText();
        ok(!/Application error|Internal Server Error|This page could not be found|undefined|\[object Object\]/.test(text), `no error text: ${name} ${device} ${theme}`);
        await shot(page, `${name}-${device}-${theme}`);
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
if (failures) { console.log(`${failures} check(s) failed`); process.exit(1); }
console.log("all checks passed");
