// Q19: server render time of the main pages, as a client-side navigation sees it (RSC request, signed in).
// Prints per page: p50 and max of total time (ms), time to first byte, and Supabase calls per request (needs NAV_LOG
// set to the same file as the server's tools/nav-latency-preload.cjs). Same env as release-e2e.
// Usage: NAV_LOG=/tmp/nav.log node tools/nav-latency.mjs [--base http://localhost:3055] [--runs 5] [--json out.json]
// --clicks: real browser clicks on the sidebar (url = address changed, ready = skeleton gone). --hover: hover each link first (warm cache).
// --max-ready <ms>: exit 1 when any link's p50 "ready" is above it (Q22b gate: 150 with --hover, url < 100 always).
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const pw = require("playwright-core");
const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = flag("--base", "http://localhost:3055");
const runs = Number(flag("--runs", 5));
const jsonOut = flag("--json");
const { NEXT_PUBLIC_SUPABASE_URL: sb, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service, NAV_LOG: navLog } = process.env;
if (!sb || !anon || !service) { console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY"); process.exit(2); }
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

const email = `nav-latency-${randomUUID()}@example.com`;
const password = "nav-latency-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Nav Tester" }) });

const pages = [
  ["today", "/ielts/plan"],
  ["road", "/ielts/plan/week"],
  ["dashboard", "/ielts/dashboard"],
  ["stats", "/ielts/stats"],
  ["vocab", "/ielts/vocab"],
  ["grammar", "/ielts/grammar"],
  ["mock-tests", "/ielts/mock-tests"],
  ["dictation", "/ielts/dictation"],
  ["pron", "/ielts/pronunciation"],
  ["feedback", "/ielts/feedback"],
  ["samples", "/ielts/samples"],
  ["account", "/account"],
  ["guide", "/account/guide"],
  ["settings", "/settings"],
];

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext();
const page = await context.newPage();
await page.goto(`${base}/login`);
await page.fill("#email", email);
await page.fill("#password", password);
await page.click("button[type=submit]");
await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
const cookie = (await context.cookies()).map((c) => `${c.name}=${c.value}`).join("; ");

const lines = () => (navLog && existsSync(navLog) ? readFileSync(navLog, "utf8").split("\n").filter(Boolean) : []);
// Browser clicks: what the learner feels. `url` = the address changed (the loading skeleton shows), `ready` = the skeleton is gone.
const clicks = [];
if (args.includes("--clicks")) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${base}/ielts/plan`);
  await page.waitForLoadState("networkidle");
  const hrefs = await page.$$eval("aside nav a", (links) => links.map((a) => a.getAttribute("href")));
  for (let round = 1; round <= 3; round++) {
    for (const href of hrefs) {
      // go back to the plan page between clicks so each click is a real navigation
      const from = href === "/ielts/grammar" ? "/ielts/samples" : "/ielts/grammar";
      await page.evaluate((h) => document.querySelector(`aside nav a[href="${h}"]`).click(), from);
      await page.waitForFunction((h) => location.pathname.startsWith(h) && !document.querySelector('main [aria-busy="true"]'), from, { timeout: 30000 });
      await page.waitForLoadState("networkidle"); await page.waitForTimeout(800);
      const before = lines().length;
      if (args.includes("--hover")) { await page.hover(`aside nav a[href="${href}"]`); await page.waitForTimeout(900); } // NavLink prefetches the page on hover
      const t0 = performance.now();
      await page.click(`aside nav a[href="${href}"]`);
      let r = { url: 0, ready: -1, at: "" };
      try {
        await page.waitForFunction((h) => location.pathname.startsWith(h), href, { polling: "raf", timeout: 15000 });
        r.url = performance.now() - t0;
        await page.waitForFunction(() => !document.querySelector('main [aria-busy="true"]'), null, { polling: "raf", timeout: 15000 });
        r.ready = performance.now() - t0;
      } catch { r.at = page.url(); }
      await page.waitForTimeout(400);
      clicks.push({ round, href, db: lines().length - before, ...r }); if (r.ready < 0) console.log("stuck", href, r.at);
    }
  }
  const by = new Map();
  for (const c of clicks) if (c.round > 1) by.set(c.href, [...(by.get(c.href) ?? []), c]);
  for (const [href, list] of by) {
    const ready = list.map((c) => c.ready), url = list.map((c) => c.url);
    if (flag("--max-ready") && p50(ready) > Number(flag("--max-ready"))) process.exitCode = 1;
    if (p50(url) > 100) process.exitCode = 1;
    console.log(`click ${href.padEnd(24)} url ${Math.round(p50(url))} ms  ready p50 ${Math.round(p50(ready))} ms  max ${Math.round(Math.max(...ready))}  db ${p50(list.map((c) => c.db))}`);
  }
}
await browser.close();

function p50(a) { return [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]; }
const results = [];
for (const [name, path] of pages) {
  const total = [], first = [], calls = [];
  let status = 0, bytes = 0;
  for (let i = 0; i <= runs; i++) {
    const before = lines().length;
    const t0 = performance.now();
    const res = await fetch(`${base}${path}`, { headers: { cookie, RSC: "1" }, redirect: "manual" });
    const reader = res.body.getReader();
    let t1 = 0, size = 0;
    const stamps = [];
    for (;;) { const { done, value } = await reader.read(); if (!t1) t1 = performance.now(); if (done) break; size += value.length; stamps.push(`${Math.round(performance.now() - t0)}ms+${value.length}B`); }
    if (args.includes("--chunks") && i === 1) console.log(`  chunks ${name}: ${stamps.join(" ")}`);
    const t2 = performance.now();
    if (i === 0) continue; // warm-up
    status = res.status; bytes = size;
    total.push(t2 - t0); first.push(t1 - t0); calls.push(lines().length - before);
  }
  const row = { name, path, status, kb: Math.round(bytes / 1024), totalP50: Math.round(p50(total)), totalMax: Math.round(Math.max(...total)), firstByteP50: Math.round(p50(first)), dbCalls: p50(calls) };
  results.push(row);
  console.log(`${name.padEnd(11)} ${String(row.status).padEnd(4)} total p50 ${String(row.totalP50).padStart(5)} ms  max ${String(row.totalMax).padStart(5)}  ttfb ${String(row.firstByteP50).padStart(5)}  db ${String(row.dbCalls).padStart(3)}  ${row.kb} KB  ${path}`);
}
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results, null, 1));
await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
