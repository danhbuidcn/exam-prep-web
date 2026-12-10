import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));

export const env = Object.fromEntries(
  readFileSync(path.join(here, "../.env.local"), "utf8")
    .split("\n")
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
export const base = process.env.BASE_URL ?? "http://localhost:3099";
export const viewportWidth = Number(process.env.VW ?? 1280);
export const phone = viewportWidth < 640;
export const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

export const seed = (file) => JSON.parse(readFileSync(path.join(here, "../../../content/seed", file), "utf8"));
export const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
export const PASSWORD = "test-password-123";

export const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export const visible = (locator, timeout = 10000) =>
  locator
    .first()
    .waitFor({ timeout })
    .then(
      () => true,
      () => false,
    );

export const waitCount = async (locator, n) => {
  for (let i = 0; i < 40; i++) {
    if ((await locator.count()) === n) return true;
    await pause(200);
  }
  return false;
};

let checks = 0;
export const ok = (cond, message) => {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${message}`);
};
export const checkCount = () => checks;

export async function createLearner(prefix, profile = {}) {
  const email = `${prefix}-${Date.now()}@example.com`;
  const { data, error } = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  if (error) throw error;
  await admin
    .from("profiles")
    .update({ onboarded_at: new Date().toISOString(), ...profile })
    .eq("user_id", data.user.id);
  return { email, userId: data.user.id, remove: () => admin.auth.admin.deleteUser(data.user.id) };
}

export async function openBrowser(launch = {}, context = {}) {
  const browser = await chromium.launch({ channel: "chrome", headless: true, ...launch });
  const ctx = await browser.newContext({
    viewport: { width: viewportWidth, height: Number(process.env.VH ?? 900) },
    colorScheme: process.env.DARK ? "dark" : "light",
    ...context,
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(Number(process.env.E2E_TIMEOUT ?? 15000));
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const shot = async (name) =>
    shotsDir &&
    (await page.screenshot({ path: path.join(shotsDir, `${name}${process.env.VW ? `-${process.env.VW}` : ""}.png`), fullPage: true }));
  return { browser, context: ctx, page, errors, shot };
}

export async function login(page, email) {
  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
}

export async function noSideScroll(page, url) {
  await page.goto(`${base}${url}`);
  await page.waitForLoadState("networkidle");
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  ok(!wide, `no sideways scroll on ${url}`);
}

export async function noOverflowHere(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(overflow <= 0, `${label}: horizontal overflow ${overflow}px`);
}
