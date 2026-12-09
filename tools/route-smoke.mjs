import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.resolve("apps/web/package.json"));
const { chromium } = require("playwright-core");
const { createClient } = require("@supabase/supabase-js");

const env = Object.fromEntries(
  readFileSync("apps/web/.env.local", "utf8")
    .split("\n")
    .filter((line) => /^[A-Z_]+=/.test(line))
    .map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]),
);
const base = process.env.BASE_URL ?? "http://localhost:3002";
const filter = process.argv[2];

function staticRoutes(dir, prefix = "") {
  const routes = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name.startsWith("[") || name === "api" || name === "auth") continue;
      const segment = name.startsWith("(") ? "" : `/${name}`;
      routes.push(...staticRoutes(full, prefix + segment));
    } else if (name === "page.tsx") routes.push(prefix || "/");
  }
  return routes;
}

const routes = [...new Set(staticRoutes("apps/web/app"))].sort().filter((route) => !filter || route.includes(filter));
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `smoke-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString(), display_name: "An" }).eq("user_id", created.user.id);

const browser = await chromium.launch({ channel: "chrome", headless: true });
const failures = [];
try {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const pageErrors = [];
  page.on("pageerror", (pageError) => pageErrors.push(pageError.message));
  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', "test-password-123");
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 60000 });
  const linked = new Map();
  const visit = async (route) => {
    pageErrors.length = 0;
    const response = await page.goto(base + route, { timeout: 120000 }).catch((gotoError) => ({ status: () => gotoError.message }));
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    const status = response?.status();
    const hasErrorBoundary = await page.locator("text=/Kh\\u00f4ng t\\u1ea3i \\u0111\\u01b0\\u1ee3c|Application error/").count();
    const ok = status === 200 && !hasErrorBoundary && pageErrors.length === 0;
    if (!ok) failures.push(route);
    console.log(`${ok ? "ok  " : "FAIL"} ${status} ${route}${pageErrors.length ? ` · ${pageErrors[0]}` : ""}${hasErrorBoundary ? " · error boundary" : ""}`);
    for (const href of await page.$$eval("a[href^='/']", (links) => links.map((link) => link.getAttribute("href")))) {
      const path = href.split(/[?#]/)[0];
      const parent = path.split("/").slice(0, -1).join("/");
      if (!routes.includes(path) && !linked.has(parent) && path.split("/").length > 2) linked.set(parent, path);
    }
  };
  for (const route of routes) await visit(route);
  const dynamicRoutes = filter ? [] : [...linked.values()];
  for (const route of dynamicRoutes) await visit(route);
  routes.push(...dynamicRoutes);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
console.log(`${routes.length - failures.length}/${routes.length} routes ok`);
process.exit(failures.length ? 1 : 0);
