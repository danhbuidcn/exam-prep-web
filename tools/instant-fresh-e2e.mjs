// Q22b: the client page cache (staleTimes 30 s) must never show stale data after a write.
// Visit Từ vựng (cached), switch the language in Cài đặt (a write), come back to Từ vựng within 30 s: the page must be in the new language.
// Needs the same env as nav-latency (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY) and `next start` on --base.
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
const pw = createRequire(import.meta.url)("playwright-core");
const base = process.argv.includes("--base") ? process.argv[process.argv.indexOf("--base") + 1] : "http://localhost:3055";
const { NEXT_PUBLIC_SUPABASE_URL: sb, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !service) { console.error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY"); process.exit(2); }
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json" }, ...init });
const email = `fresh-${randomUUID()}@example.com`, password = "fresh-password-1";
const { id } = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
await rest(`/rest/v1/profiles?user_id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Fresh Tester" }) });
const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
let failed = false;
try {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(`${base}/login`);
  await page.fill("#email", email); await page.fill("#password", password); await page.click("button[type=submit]");
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
  const go = async (href) => {
    await page.click(`aside nav a[href="${href}"]`);
    await page.waitForFunction((h) => location.pathname.startsWith(h) && !document.querySelector('main [aria-busy="true"]'), href, { timeout: 30000 });
    await page.waitForTimeout(300);
  };
  const title = () => page.locator("main h1").first().innerText();
  await page.goto(`${base}/ielts/vocab`); await page.waitForLoadState("networkidle");
  const before = await title();
  await page.goto(`${base}/settings`); await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "English", exact: true }).or(page.getByRole("radio", { name: "English", exact: true })).first().click();
  await page.waitForTimeout(1500);
  await go("/ielts/vocab");
  const after = await title();
  const ok = after !== before;
  console.log(`${ok ? "ok  " : "FAIL"} vocab title after the language write: "${before}" -> "${after}"`);
  failed = !ok;
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${id}`, { method: "DELETE" });
}
process.exit(failed ? 1 : 0);
