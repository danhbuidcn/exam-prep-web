// Browser test for Q39c (result screen, "Mint Play"): a finished Reading attempt opens the result page with the seedling, a heading,
// no sideways scroll and no console error at 390 / 768 / 1440 / 1920 px in light and dark. Screenshots go to --out.
// Usage: node tools/result-screen-e2e.mjs [--base http://127.0.0.1:3002] [--out /tmp/result-screen]. Needs NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(import.meta.url);
const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) {
    try { return require(id); } catch { /* try next */ }
  }
  console.error("playwright-core not found");
  process.exit(2);
})();
const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = flag("--base", "http://127.0.0.1:3002");
const outDir = flag("--out", "/tmp/result-screen");
const { NEXT_PUBLIC_SUPABASE_URL: sb, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !service) { console.error("Need the Supabase env vars"); process.exit(2); }
mkdirSync(outDir, { recursive: true });

let failures = 0;
const ok = (cond, message) => { if (!cond) failures++; console.log(`${cond ? "ok  " : "FAIL"} ${message}`); };
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers ?? {}) } });

const [test] = await (await rest("/rest/v1/tests?select=id,version&skill=eq.reading&limit=1")).json();
const email = `result-screen-${randomUUID()}@example.com`;
const password = "result-screen-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId || !test) { console.error("setup failed", created, test); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Lan" }) });
const now = Date.now();
const makeAttempt = async (raw) => (await (await rest("/rest/v1/attempts", { method: "POST", body: JSON.stringify({
  user_id: userId, program: "ielts", test_ref: test.id, content_version: test.version, mode: "practice", skill: "reading", status: "submitted", answers: {},
  started_at: new Date(now - 760000).toISOString(), submitted_at: new Date(now).toISOString(), elapsed_seconds: 760, raw_score: raw, max_score: 10, band: raw >= 6 ? 6.5 : 4.5,
}) })).json())[0];
const good = await makeAttempt(9);
const low = await makeAttempt(3);
if (!good?.id || !low?.id) { console.error("attempt insert failed", good, low); process.exit(2); }

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
try {
  for (const scheme of ["light", "dark"]) {
    for (const [name, width, height] of [["390", 390, 844], ["768", 768, 1024], ["1440", 1440, 900], ["1920", 1920, 1080]]) {
      const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme });
      const page = await context.newPage();
      page.on("pageerror", (e) => ok(false, `pageerror: ${e.message.slice(0, 120)}`));
      page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) ok(false, `console.error: ${m.text().slice(0, 120)}`); });
      await page.goto(`${base}/login`);
      await page.fill("#email", email);
      await page.fill("#password", password);
      await page.click("button[type=submit]");
      await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 90000 });
      for (const [kind, attempt, heading] of [["good", good, "Tốt lắm!"], ["low", low, "Gần được rồi"]]) {
        await page.goto(`${base}/ielts/reading/${test.id}/result?attempt=${attempt.id}`);
        await page.waitForSelector("h1", { timeout: 90000 });
        ok((await page.locator("h1").first().innerText()).includes(heading), `${name} ${scheme} ${kind}: heading "${heading}"`);
        ok(await page.locator("svg.sprout-pop").count() === 1, `${name} ${scheme} ${kind}: seedling shown`);
        ok((await page.locator(".burst").count()) === (kind === "good" ? 1 : 0), `${name} ${scheme} ${kind}: confetti only when passed`);
        ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} ${scheme} ${kind}: no sideways scroll`);
        await page.screenshot({ path: `${outDir}/result-${kind}-${name}-${scheme}.png` });
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
console.log(failures ? `${failures} FAIL` : "all ok");
process.exit(failures ? 1 : 0);
