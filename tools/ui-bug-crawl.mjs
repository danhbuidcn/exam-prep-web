// UI bug crawl of the web app: logs in as a throwaway onboarded learner, visits every page route
// (dynamic routes: the first matching link found while crawling), at 390 / 768 / 1440 × light / dark.
// Per page: full-page screenshot (jpeg) + machine checks: horizontal overflow, clipped text, elements covered by
// fixed/sticky layers, small touch targets (mobile), empty boxes, console errors, HTTP >= 400, load time.
// Extra concrete paths for dynamic routes: <out>/seeds.txt (one per line).
// Writes <out>/crawl.json and <out>/shots/<route-slug>-<device>-<theme>.jpg. Never fails: it is a report.
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (from apps/web/.env.local).
// Usage: node tools/ui-bug-crawl.mjs [--base http://localhost:3002] [--out docs/reviews/2026-12-03-ui-bugs]
//        [--only mobile|tablet|desktop] [--theme light|dark] [--match /ielts/vocab]
import { mkdirSync, writeFileSync, readdirSync, statSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(import.meta.url);
const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) {
    try { return require(id); } catch { /* next */ }
  }
  console.error("playwright-core not found");
  process.exit(2);
})();

const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = flag("--base", "http://localhost:3002");
const outDir = flag("--out", "docs/reviews/2026-12-03-ui-bugs");
const onlyDevice = flag("--only"), onlyTheme = flag("--theme"), match = flag("--match");
const { NEXT_PUBLIC_SUPABASE_URL: sb, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !anon || !service) { console.error("Set the Supabase env vars (see header)"); process.exit(2); }
mkdirSync(path.join(outDir, "shots"), { recursive: true });

// Route templates from the app folder: (group) segments dropped, [param] = one segment.
const appDir = "apps/web/src/app";
const templates = [];
(function walk(dir, segs) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, /^\(.*\)$/.test(name) ? segs : [...segs, name]);
    else if (name === "page.tsx") templates.push("/" + segs.join("/"));
  }
})(appDir, []);
const toRegex = (t) => new RegExp("^" + t.replace(/\[[^\]]+\]/g, "[^/]+") + "/?$");
const isDynamic = (t) => t.includes("[");
// static routes beat dynamic ones ([skill]/[id] must not swallow /ielts/vocab/review)
const templateOf = (p) => templates.filter((t) => !isDynamic(t)).find((t) => toRegex(t).test(p))
  // most specific first: fewer [params] (so /ielts/dictation/[id] beats /ielts/[skill]/[id]), then the longer pattern
  ?? templates.filter(isDynamic).sort((a, b) => a.split("[").length - b.split("[").length || b.length - a.length).find((t) => toRegex(t).test(p));
const SKIP = new Set(["/", "/login", "/signup", "/forgot"]); // visited logged-out instead

// Throwaway learner, onboarded.
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });
const email = `ui-crawl-${randomUUID()}@example.com`, password = "ui-crawl-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
if (!created.id) { console.error("could not create user", created); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${created.id}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Crawl Tester" }) });

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const devices = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };

const measure = (isMobile) => {
  const out = { overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, clipped: [], covered: [], small: [], empty: [], offscreen: [] };
  const vis = (el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 2 && r.height > 2 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.05; };
  const label = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.dataset.testid ? `[${el.dataset.testid}]` : ""} "${(el.innerText || el.getAttribute("aria-label") || el.placeholder || "").trim().replace(/\s+/g, " ").slice(0, 40)}"`;
  const W = innerWidth;
  for (const el of document.body.querySelectorAll("*")) {
    if (!vis(el) || el.closest("[aria-hidden=true], nextjs-portal, [data-nextjs-toast]")) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (hasText && /hidden|clip/.test(s.overflowX + s.overflow) && el.scrollWidth > el.clientWidth + 1)
      out.clipped.push(`${label(el)} ${el.clientWidth}/${el.scrollWidth}px${s.textOverflow === "ellipsis" ? " (ellipsis)" : ""}`);
    if (hasText && /hidden|clip/.test(s.overflowY + s.overflow) && el.scrollHeight > el.clientHeight + 2 && !/auto|scroll/.test(s.overflowY) && s.webkitLineClamp === "none")
      out.clipped.push(`${label(el)} cao ${el.clientHeight}/${el.scrollHeight}px`);
    if (hasText && (r.right > W + 1 || r.left < -1) && s.position !== "fixed") out.offscreen.push(`${label(el)} x=${Math.round(r.left)}..${Math.round(r.right)}`);
    const boxy = s.backgroundColor !== "rgba(0, 0, 0, 0)" || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== "none";
    if (boxy && r.width > 24 && r.height > 24 && !el.innerText.trim() && !el.querySelector("svg,img,video,canvas,input,textarea,select,audio,iframe,[role=img],[role=progressbar]")
      && !/^(INPUT|TEXTAREA|SELECT|IMG|SVG|HR|PROGRESS|CANVAS|VIDEO|IFRAME)$/i.test(el.tagName) && !el.matches("[role=progressbar], [role=separator], [aria-busy=true], [class*=skeleton], [class*=progress], [class*=track], [class*=bar], [class*=ring], [class*=dot], [class*=avatar]"))
      out.empty.push(`${label(el)} ${Math.round(r.width)}x${Math.round(r.height)} at y=${Math.round(r.top + scrollY)}`);
  }
  for (const el of document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab]")) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (isMobile && (r.height < 40 || r.width < 40) && !el.closest("p, li > a:only-child")) out.small.push(`${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) continue;
    const pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 4, r.top + 4], [r.right - 4, r.bottom - 4]];
    const hits = pts.map(([x, y]) => document.elementFromPoint(x, y)).filter((h) => h && h !== el && !el.contains(h) && !h.contains(el));
    if (hits.length >= 2) out.covered.push(`${label(el)} bị che bởi ${label(hits[0])}`);
  }
  for (const k of ["clipped", "covered", "small", "empty", "offscreen"]) out[k] = [...new Set(out[k])].slice(0, 25);
  return out;
};

async function login(context) {
  const page = await context.newPage();
  await page.goto(`${base}/login`);
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
  return page;
}

const slug = (p) => p.replace(/^\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/-$/, "") || "root";
const results = [];

async function visit(page, p, device, theme, isMobile) {
  const errors = [], bad = [];
  const onConsole = (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); };
  const onPageErr = (e) => errors.push(`pageerror: ${e.message.slice(0, 200)}`);
  const onResp = (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) bad.push(`${r.status()} ${r.url().replace(base, "").slice(0, 120)}`); };
  page.on("console", onConsole); page.on("pageerror", onPageErr); page.on("response", onResp);
  const t0 = Date.now();
  let status = 0, finalUrl = "";
  try {
    const resp = await page.goto(`${base}${p}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    status = resp?.status() ?? 0;
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  } catch (e) { errors.push(`goto: ${e.message.slice(0, 120)}`); }
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(400);
  finalUrl = page.url().replace(base, "");
  const m = await page.evaluate(measure, isMobile).catch((e) => ({ error: String(e) }));
  const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => h && h.startsWith("/"))).catch(() => []);
  const file = `${slug(p)}-${device}-${theme}.jpg`;
  await page.screenshot({ path: path.join(outDir, "shots", file), fullPage: true, type: "jpeg", quality: 55 }).catch(() => {});
  page.off("console", onConsole); page.off("pageerror", onPageErr); page.off("response", onResp);
  results.push({ path: p, template: templateOf(p.split("?")[0]) ?? null, device, theme, status, finalUrl, loadMs, errors: [...new Set(errors)], bad: [...new Set(bad)], ...m, shot: `shots/${file}` });
  console.log(`${device} ${theme} ${p} → ${finalUrl} ${status} ${loadMs}ms ov=${m.overflowX ?? "?"} clip=${m.clipped?.length ?? "?"} cov=${m.covered?.length ?? "?"} empty=${m.empty?.length ?? "?"} err=${errors.length + bad.length}`);
  return links;
}

// Discover concrete paths once (mobile light), then reuse the list for the other device/theme pairs.
async function discover() {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await login(context);
  const seen = new Map(); // template -> concrete path
  const queue = templates.filter((t) => !isDynamic(t) && !SKIP.has(t));
  for (const t of queue) seen.set(t, t);
  const toScan = [...queue];
  while (toScan.length) {
    const p = toScan.shift();
    await page.goto(`${base}${p}`, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
    await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
    const hrefs = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"))).catch(() => []);
    for (const h of hrefs) {
      if (!h || !h.startsWith("/")) continue;
      const clean = h.split("#")[0].split("?")[0];
      const t = templateOf(clean);
      if (t && isDynamic(t) && !seen.has(t)) { seen.set(t, clean); toScan.push(clean); }
    }
  }
  const seedFile = path.join(outDir, "seeds.txt");
  if (existsSync(seedFile)) for (const line of readFileSync(seedFile, "utf8").split("\n")) {
    const p = line.trim(); if (!p || p.startsWith("#")) continue;
    const t = templateOf(p); if (t && !seen.has(t)) seen.set(t, p);
  }
  await context.close();
  const missing = templates.filter((t) => isDynamic(t) && !seen.has(t));
  return { paths: [...seen.values()], missing };
}

const { paths, missing } = await discover();
console.log(`routes: ${paths.length} found, dynamic without a link: ${missing.join(" ") || "none"}`);
const selected = paths.filter((p) => !match || p.includes(match)).sort();

// Logged-out pages first.
for (const [device, [width, height]] of Object.entries(devices)) {
  if (onlyDevice && onlyDevice !== device) continue;
  for (const theme of ["light", "dark"]) {
    if (onlyTheme && onlyTheme !== theme) continue;
    const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    if (!match) for (const p of ["/login", "/signup", "/forgot"]) await visit(page, p, device, theme, device === "mobile");
    await ctx.close();
    const ctx2 = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce" });
    const page2 = await login(ctx2);
    for (const p of selected) await visit(page2, p, device, theme, device === "mobile");
    await ctx2.close();
  }
}
await browser.close();
writeFileSync(path.join(outDir, "crawl.json"), JSON.stringify({ base, at: new Date().toISOString(), user: email, missing, results }, null, 1));
const sum = (k) => results.filter((r) => (Array.isArray(r[k]) ? r[k].length : r[k] > 0)).length;
console.log(`pages×views: ${results.length} · overflowX: ${sum("overflowX")} · clipped: ${sum("clipped")} · covered: ${sum("covered")} · empty: ${sum("empty")} · errors: ${sum("errors")} · http>=400: ${sum("bad")}`);
