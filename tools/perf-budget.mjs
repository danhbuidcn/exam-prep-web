// Q32: JS the browser really downloads per page (cold cache, signed in) and time to first byte, checked against a budget.
// Budget (docs/decisions.md 2026-11-29): JS per route <= 250 KB gzip (network bytes with compression), TTFB p50 of the document < 400 ms.
// Needs a production server (`npm run build && npm start -w apps/web -- -p 3056`) and the env of release-e2e (export from apps/web/.env.local).
// Usage: node tools/perf-budget.mjs [--base http://localhost:3056] [--max-js 250] [--max-ttfb 400] [--runs 3] [--json out.json]
// Exit 1 when any page is over budget. Chrome must be installed (channel "chrome"), like the other e2e tools.
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";

const pw = createRequire(import.meta.url)("playwright-core");
const args = process.argv.slice(2);
const flag = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = flag("--base", "http://localhost:3056");
const maxJs = Number(flag("--max-js", 250));
const maxTtfb = Number(flag("--max-ttfb", 400));
// Known exceptions (KB): /settings validates with zod on every change (24 KB gzip) and cannot load it later without an async form. Remove when the form loads zod lazily.
const allow = { "/settings": 255 };
const runs = Number(flag("--runs", 3));
const { NEXT_PUBLIC_SUPABASE_URL: sb, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !service) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY"); process.exit(2); }
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

const email = `perf-budget-${randomUUID()}@example.com`;
const password = "perf-budget-password-1";
const { id: userId } = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Perf Tester" }) });

const pages = [
  "/ielts/plan", "/ielts/plan/week", "/ielts/dashboard", "/ielts/stats", "/ielts/vocab", "/ielts/vocab?tab=lib", "/ielts/vocab?tab=mine", "/ielts/grammar", "/ielts/mock-tests",
  "/ielts/dictation", "/ielts/pronunciation", "/ielts/feedback", "/ielts/samples", "/ielts/shadowing", "/ielts/impromptu", "/ielts/tutor", "/ielts/lessons",
  "/ielts/tools", "/ielts/error-log", "/account", "/settings",
];
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const results = [];
try {
  const login = await (await browser.newContext()).newPage();
  const ctx = login.context();
  await login.goto(`${base}/login`);
  await login.fill("#email", email);
  await login.fill("#password", password);
  await login.click("button[type=submit]");
  await login.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
  const state = await ctx.storageState();
  await login.goto(`${base}${pages[0]}`); // warm the server once so the first page is not a cold start
  for (const path of pages) {
    const jsKb = [], ttfb = [];
    for (let i = 0; i < runs; i++) {
      const c = await browser.newContext({ storageState: state, viewport: { width: 1440, height: 900 } }); // new context = empty HTTP cache
      const page = await c.newPage();
      const cdp = await c.newCDPSession(page);
      await cdp.send("Network.enable");
      const kinds = new Map();
      let bytes = 0;
      cdp.on("Network.responseReceived", (e) => kinds.set(e.requestId, e.type));
      cdp.on("Network.loadingFinished", (e) => { if (kinds.get(e.requestId) === "Script") bytes += e.encodedDataLength; });
      await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
      ttfb.push(await page.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; return n.responseStart - n.requestStart; }));
      jsKb.push(bytes / 1024);
      await c.close();
    }
    results.push({ path, jsKb: Math.round(median(jsKb)), ttfbMs: Math.round(median(ttfb)) });
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}

const bad = results.filter((r) => r.jsKb > (allow[r.path] ?? maxJs) || r.ttfbMs > maxTtfb);
console.log("route".padEnd(28), "JS KB".padStart(7), "TTFB ms".padStart(8));
for (const r of results) console.log(r.path.padEnd(28), String(r.jsKb).padStart(7), String(r.ttfbMs).padStart(8), bad.includes(r) ? " OVER" : "");
console.log(bad.length ? `\n${bad.length} page(s) over budget (JS > ${maxJs} KB or TTFB > ${maxTtfb} ms)` : `\nall ${results.length} pages within budget (JS <= ${maxJs} KB, TTFB <= ${maxTtfb} ms)`);
const jsonOut = flag("--json");
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results, null, 1));
process.exit(bad.length ? 1 : 0);
