// Shared setup for the browser tests in tools/: playwright, flags, throwaway user, login, overflow and screenshot helpers.
// Needs NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (export from apps/web/.env.local).
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(import.meta.url);
const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) {
    try {
      return require(id);
    } catch {}
  }
  console.error("playwright-core not found: run npm install, or set PW_CORE=/path/to/node_modules/playwright-core");
  process.exit(2);
})();

const args = process.argv.slice(2);
export const flag = (name, fallback = null) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
export const DEVICES = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };
export const THEMES = ["light", "dark"];

export function startRun({ name, out, base = "http://localhost:3002" }) {
  const run = { name, base: flag("--base", base), outDir: flag("--out", out), shots: !args.includes("--no-shots"), failures: 0 };
  const { NEXT_PUBLIC_SUPABASE_URL: sb, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
  if (!sb || !anon || !service) {
    console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY");
    process.exit(2);
  }
  if (run.shots) mkdirSync(run.outDir, { recursive: true });

  run.ok = (cond, message) => {
    if (!cond) run.failures++;
    console.log(`${cond ? "ok  " : "FAIL"} ${message}`);
  };
  run.rest = (p, init = {}) =>
    fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });
  run.patchProfile = (table, values) => run.rest(`/rest/v1/${table}?user_id=eq.${run.userId}`, { method: "PATCH", body: JSON.stringify(values) });

  run.createUser = async (displayName) => {
    run.email = `${name}-${randomUUID()}@example.com`;
    run.password = `${name}-password-1`;
    const created = await (await run.rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email: run.email, password: run.password, email_confirm: true }) })).json();
    if (!created.id) {
      console.error("could not create user", created);
      process.exit(2);
    }
    run.userId = created.id;
    await run.patchProfile("profiles", { onboarded_at: new Date().toISOString(), display_name: displayName });
    const session = await (
      await fetch(`${sb}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: anon, "Content-Type": "application/json" }, body: JSON.stringify({ email: run.email, password: run.password }) })
    ).json();
    run.token = session.access_token;
  };
  run.api = (method, p, body) =>
    fetch(`${run.base}/api/v1${p}`, { method, headers: { Authorization: `Bearer ${run.token}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined })
      .then((r) => r.text())
      .then((text) => (text ? JSON.parse(text) : null));

  run.launch = async () => {
    run.browser = await pw.chromium.launch({ channel: "chrome", headless: true });
    return run.browser;
  };
  run.open = async (device, theme = "light", { timeout = 30000, ignoreErrors = null, watchConsole = true } = {}) => {
    const [width, height] = DEVICES[device];
    const context = await run.browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("pageerror", (e) => {
      if (!ignoreErrors?.test(e.message)) run.ok(false, `[${device}] pageerror at ${page.url()}: ${e.message.slice(0, 1800)}`);
    });
    if (watchConsole)
      page.on("console", (m) => {
        if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) run.ok(false, `console.error: ${m.text()}`);
      });
    await page.goto(`${run.base}/login`);
    await page.fill("#email", run.email);
    await page.fill("#password", run.password);
    await page.click("button[type=submit]");
    await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout });
    return { context, page };
  };

  run.overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  run.hydrated = (page, selector = "input,textarea", timeout = 30000) =>
    page.waitForFunction((sel) => [...document.querySelectorAll(sel)].every((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber"))), selector, { timeout });
  run.shot = async (page, file) => {
    if (!run.shots) return;
    await run.hydrated(page);
    await page.screenshot({ path: path.join(run.outDir, `${file}.png`) });
  };

  run.finish = async (error) => {
    if (error) {
      run.failures++;
      console.log(`FAIL ${name} crashed: ${String(error?.stack ?? error).slice(0, 800)}`);
    }
    await run.browser?.close();
    if (run.userId) await run.rest(`/auth/v1/admin/users/${run.userId}`, { method: "DELETE" });
    console.log(run.failures ? `${run.failures} check(s) failed` : `${name}: all checks passed`);
    process.exit(run.failures ? 1 : 0);
  };
  return run;
}
