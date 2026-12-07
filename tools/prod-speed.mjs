// Q40a: speed baseline of the real site (PROD) as a phone on 4G sees it. Measures only; changes no code.
// Per main screen, cold load (empty cache): TTFB, FCP, LCP, CLS, long-task total, JS requests/KB, worst interaction time.
// Then screen changes by tapping the bottom tabs (first visit, repeat visit): address change ("url") and skeleton gone ("ready").
// Optional --lighthouse: Lighthouse mobile performance score per screen (downloads lighthouse via npx on first use).
// A throwaway learner is created on PROD with the service key (fetched at run time from the Supabase management API using
// SUPABASE_ACCESS_TOKEN; never written to disk) and deleted at the end, even on failure.
// Env: SUPABASE_ACCESS_TOKEN (export from apps/web/.env.local). Optional: PROD_URL, PROD_REF, PW_CORE.
// Usage: node tools/prod-speed.mjs [--runs 3] [--lighthouse] [--json out.json] [--only today,vocab] [--fast] [--local] [--lh-dir dir]   (--fast = no network/CPU throttle, for a dry run)
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(import.meta.url);
const pw = require(process.env.PW_CORE || "playwright-core");
const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = (process.env.PROD_URL || "https://exam-prep-one-phi.vercel.app").replace(/\/$/, "");
const ref = process.env.PROD_REF || "lhgpruivqpxfnmqixtoc";
const runs = Number(flag("--runs", 3));
const only = flag("--only")?.split(",");
const throttle = !args.includes("--fast");
const local = args.includes("--local"); // measure a local `next start` (PROD_URL=http://localhost:PORT) against local Supabase; no management token needed
const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!local && !token) { console.error("Set SUPABASE_ACCESS_TOKEN (or use --local with NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)"); process.exit(2); }

// "Slow 4G" as Lighthouse mobile defines it (1.6 Mbps down, 750 kbps up, 150 ms RTT) + 4x slower CPU.
const NETWORK = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 };
const screens = [
  ["today", "/ielts/plan/today"], ["road", "/ielts/plan"], ["practice", "/ielts/practice"], ["me", "/ielts/me"],
  ["dashboard", "/ielts/dashboard"], ["stats", "/ielts/stats"], ["vocab", "/ielts/vocab"], ["grammar", "/ielts/grammar"],
  ["mock-tests", "/ielts/mock-tests"], ["dictation", "/ielts/dictation"], ["pronunciation", "/ielts/pronunciation"],
  ["settings", "/settings"], ["guide", "/guide"],
].filter(([n]) => !only || only.includes(n));

const mgmt = (p) => fetch(`https://api.supabase.com/v1/projects/${ref}${p}`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json());
const service = local ? process.env.SUPABASE_SERVICE_ROLE_KEY : (await mgmt("/api-keys?reveal=true")).find((k) => k.name === "service_role")?.api_key;
if (!service) { console.error("no service key"); process.exit(2); }
const sb = local ? process.env.NEXT_PUBLIC_SUPABASE_URL : `https://${ref}.supabase.co`;
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

const email = `speed-${randomUUID()}@example.com`;
const password = `speed-${randomUUID()}`;
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId) { console.error("could not create the test user", JSON.stringify(created).slice(0, 200)); process.exit(2); }
let browser;
const cleanup = async () => { await browser?.close().catch(() => {}); await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" }).catch(() => {}); };
process.on("SIGINT", async () => { await cleanup(); process.exit(130); });

const p50 = (a) => { const s = a.filter((x) => x != null).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const r0 = (x) => (x == null ? null : Math.round(x));
const results = { base, at: new Date().toISOString(), throttle, runs, screens: [], transitions: [], lighthouse: [] };

// Metrics collected in the page: LCP, CLS, long tasks, slowest interaction (event timing, 16 ms+).
const observe = () => {
  const m = (window.__m = { lcp: 0, cls: 0, longTask: 0, interaction: 0 });
  const po = (type, fn, extra = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...extra }); } catch {} };
  po("largest-contentful-paint", (e) => { m.lcp = e.startTime; });
  po("layout-shift", (e) => { if (!e.hadRecentInput) m.cls += e.value; });
  po("longtask", (e) => { m.longTask += Math.max(0, e.duration - 50); });
  po("event", (e) => { if (e.interactionId) m.interaction = Math.max(m.interaction, e.duration); }, { durationThreshold: 16 });
};

async function newPage(storageState, { throttleNow = throttle } = {}) {
  const context = await browser.newContext({ storageState, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 13; moto g power) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36" });
  await context.addInitScript(observe);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  if (throttleNow) {
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", NETWORK);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  return { context, page, cdp };
}

try {
  browser = await pw.chromium.launch({ channel: "chrome", headless: true });
  // Sign in once (unthrottled) over the real login form; the cookies are reused for every cold load.
  await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Speed Tester" }) });
  const login = await newPage(undefined, { throttleNow: false });
  await login.page.goto(`${base}/login`);
  await login.page.fill("#email", email);
  await login.page.fill("#password", password);
  await login.page.click("button[type=submit]");
  await login.page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
  const state = await login.context.storageState();
  await login.context.close();

  // 1. Cold loads
  for (const [name, path] of screens) {
    const rows = [];
    for (let i = 0; i < runs; i++) {
      const { context, page } = await newPage(state);
      const requests = [];
      page.on("response", async (res) => { if (/\.js(\?|$)/.test(res.url())) { const h = await res.allHeaders().catch(() => ({})); requests.push(Number(h["content-length"] ?? 0)); } });
      const consoleErrors = [];
      page.on("console", (c) => { if (c.type() === "error") consoleErrors.push(c.text().slice(0, 120)); });
      const res = await page.goto(`${base}${path}`, { waitUntil: "load", timeout: 90000 });
      await page.waitForTimeout(3000); // let LCP / layout shifts settle
      const nav = await page.evaluate(() => {
        const n = performance.getEntriesByType("navigation")[0];
        const fcp = performance.getEntriesByName("first-contentful-paint")[0];
        const res = performance.getEntriesByType("resource");
        const js = res.filter((r) => r.initiatorType === "script" || /\.js(\?|$)/.test(r.name));
        return { ttfb: n.responseStart, fcp: fcp?.startTime ?? null, load: n.loadEventEnd, bytes: n.transferSize + res.reduce((s, r) => s + r.transferSize, 0), js: js.length, jsKb: js.reduce((s, r) => s + r.transferSize, 0) / 1024, requests: res.length, final: location.pathname, m: window.__m };
      });
      rows.push({ status: res.status(), ...nav, errors: consoleErrors.length });
      await context.close();
    }
    const row = {
      name, path, final: rows[0].final, status: rows[0].status, ttfb: r0(p50(rows.map((r) => r.ttfb))), fcp: r0(p50(rows.map((r) => r.fcp))), lcp: r0(p50(rows.map((r) => r.m.lcp))),
      cls: Math.round(1000 * p50(rows.map((r) => r.m.cls))) / 1000, longTaskMs: r0(p50(rows.map((r) => r.m.longTask))), load: r0(p50(rows.map((r) => r.load))),
      js: p50(rows.map((r) => r.js)), jsKb: r0(p50(rows.map((r) => r.jsKb))), totalKb: r0(p50(rows.map((r) => r.bytes)) / 1024), requests: p50(rows.map((r) => r.requests)), errors: Math.max(...rows.map((r) => r.errors)),
      lcpAll: rows.map((r) => r0(r.m.lcp)),
    };
    results.screens.push(row);
    console.log(`${name.padEnd(13)} ${row.status} ${row.final === path ? "" : "→" + row.final + " "}ttfb ${row.ttfb}  fcp ${row.fcp}  lcp ${row.lcp}  cls ${row.cls}  tbt~ ${row.longTaskMs}  js ${row.js}/${row.jsKb}KB  total ${row.totalKb}KB  err ${row.errors}`);
  }

  // 2. Screen changes with the bottom tabs: tap each tab twice; round 1 = first visit, round 2 = repeat (router cache warm).
  {
    const { context, page } = await newPage(state);
    await page.goto(`${base}/ielts/plan/today`, { waitUntil: "load", timeout: 90000 });
    await page.waitForTimeout(2500);
    const hrefs = await page.$$eval("nav.sticky a", (a) => a.map((x) => x.getAttribute("href")));
    for (let round = 1; round <= 2; round++) {
      for (const href of hrefs) {
        const sel = `nav.sticky a[href="${href}"]`;
        if ((await page.url()).includes(href)) { const other = hrefs.find((h) => h !== href); await page.tap(`nav.sticky a[href="${other}"]`); await page.waitForTimeout(2500); }
        const t0 = await page.evaluate(() => performance.now());
        await page.tap(sel);
        const r = { round, href, url: null, ready: null, skeletonSeen: false };
        try {
          await page.waitForFunction((h) => location.pathname.startsWith(h), href, { polling: "raf", timeout: 20000 });
          r.url = r0(await page.evaluate((t) => performance.now() - t, t0));
          await page.waitForFunction(() => !document.querySelector('main [aria-busy="true"]'), null, { polling: "raf", timeout: 30000 });
          r.ready = r0(await page.evaluate((t) => performance.now() - t, t0));
        } catch { r.stuck = page.url(); }
        await page.waitForTimeout(1500);
        results.transitions.push(r);
        console.log(`tap ${href.padEnd(22)} round ${round}  url ${r.url} ms  ready ${r.ready} ms${r.stuck ? " STUCK " + r.stuck : ""}`);
      }
    }
    results.interactionMax = r0(await page.evaluate(() => window.__m?.interaction));
    results.clsAfterTaps = Math.round(1000 * (await page.evaluate(() => window.__m?.cls ?? 0))) / 1000;
    console.log(`slowest interaction while tapping: ${results.interactionMax} ms; CLS across the taps ${results.clsAfterTaps}`);
    await context.close();
  }

  // 3. Lighthouse mobile (own Chrome run; the cookies go in as a header so the signed-in page is audited)
  if (args.includes("--lighthouse")) {
    const cookie = state.cookies.map((c) => `${c.name}=${c.value}`).join("; ");
    for (const [name, path] of screens) {
      try {
        const out = execFileSync("npx", ["--yes", "lighthouse@12.6.1", `${base}${path}`, "--only-categories=performance", "--output=json", "--quiet",
          "--chrome-flags=--headless=new --no-sandbox", `--extra-headers=${JSON.stringify({ Cookie: cookie })}`], { maxBuffer: 64 * 1024 * 1024, timeout: 180000, env: { ...process.env, CHROME_PATH: "/usr/bin/google-chrome" } });
        const j = JSON.parse(out.toString());
        if (flag("--lh-dir")) writeFileSync(`${flag("--lh-dir")}/lh-${name}.json`, out);
        const a = j.audits;
        const row = { name, score: Math.round((j.categories.performance.score ?? 0) * 100), lcp: r0(a["largest-contentful-paint"].numericValue), tbt: r0(a["total-blocking-time"].numericValue), cls: Math.round(1000 * a["cumulative-layout-shift"].numericValue) / 1000, si: r0(a["speed-index"].numericValue), finalUrl: new URL(j.finalDisplayedUrl).pathname,
          // what to fix first: the LCP element and the scripts that cost the most main-thread time
          lcpElement: (a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? "").slice(0, 110),
          topScripts: (a["bootup-time"]?.details?.items ?? []).slice(0, 3).map((i) => `${i.url.split("/").pop().slice(0, 40)} ${r0(i.total)}ms (script ${r0(i.scripting)})`),
          unusedJsKb: r0((a["unused-javascript"]?.details?.items ?? []).reduce((x, i) => x + i.wastedBytes, 0) / 1024), mainThreadMs: r0(a["mainthread-work-breakdown"]?.numericValue) };
        results.lighthouse.push(row);
        console.log(`lighthouse ${name.padEnd(13)} score ${row.score}  lcp ${row.lcp}  tbt ${row.tbt}  cls ${row.cls}  si ${row.si}  main ${row.mainThreadMs}ms  unusedJs ${row.unusedJsKb}KB  lcpEl ${row.lcpElement}  top ${row.topScripts.join(" | ")}${row.finalUrl === path ? "" : "  →" + row.finalUrl}`);
      } catch (e) { console.log(`lighthouse ${name} failed: ${String(e.message).split("\n")[0].slice(0, 120)}`); }
    }
  }
} finally {
  await cleanup();
}
const out = flag("--json");
if (out) writeFileSync(out, JSON.stringify(results, null, 1));
