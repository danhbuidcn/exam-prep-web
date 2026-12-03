// E2E of the user guide (Q34): menu entry first in the user menu (desktop + phone), /guide home + search, an article, "helpful?", FAQ,
// redirect of /account/guide, 404 for an unknown article, no horizontal overflow at 390 / 768 / 1440 × light / dark, no console errors.
// Needs the same env as guide-shots.mjs. Usage: node tools/guide-e2e.mjs [--base http://localhost:3002] [--out docs/reviews/2026-12-03-user-guide/screens] [--no-shots]
import { mkdirSync } from "node:fs";
import path from "node:path";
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
const base = flag("--base", "http://localhost:3002");
const outDir = flag("--out", "docs/reviews/2026-12-03-user-guide/screens");
const shots = !args.includes("--no-shots");
const { NEXT_PUBLIC_SUPABASE_URL: sb, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !anon || !service) { console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY"); process.exit(2); }
if (shots) mkdirSync(outDir, { recursive: true });

let failures = 0;
const ok = (cond, message) => { if (!cond) failures++; console.log(`${cond ? "ok  " : "FAIL"} ${message}`); };
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });
const email = `guide-e2e-${randomUUID()}@example.com`;
const password = "guide-e2e-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
if (!created.id) { console.error("could not create user", created); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${created.id}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Guide Tester" }) });

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const devices = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };
const hydrated = (page) => page.waitForFunction(() => [...document.querySelectorAll("input,textarea")].every((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber"))), null, { timeout: 30000 });
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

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

try {
  for (const theme of ["light", "dark"]) {
    for (const device of Object.keys(devices)) {
      const tag = `${device} ${theme}`;
      const { context, page } = await open(device, theme);
      const snap = (name) => shots ? page.screenshot({ path: path.join(outDir, `${name}-${device}-${theme}.png`) }) : null;

      if (theme === "light") {
        // menu entry: first item of the user menu, above Notifications
        if (device === "mobile" || device === "tablet") await page.getByRole("button", { name: /Thêm|More/ }).click();
        else await page.getByRole("button", { name: /Menu tài khoản/ }).click();
        const first = page.locator('[role=menu] a, [role=dialog] a[href="/guide"]').first();
        ok((await first.getAttribute("href")) === "/guide", `${tag}: "Hướng dẫn sử dụng" is the first item of the user menu`);
        const guideBox = await page.locator('a[href="/guide"]:visible').first().boundingBox();
        const notifBox = await page.getByText("Thông báo", { exact: true }).locator("visible=true").first().boundingBox();
        ok(guideBox && notifBox && guideBox.y < notifBox.y, `${tag}: guide entry sits above Thông báo`);
        await page.locator('a[href="/guide"]:visible').first().click();
        await page.waitForURL(/\/guide$/, { timeout: 30000 });
        ok(true, `${tag}: the entry opens /guide`);
      } else {
        await page.goto(`${base}/guide`);
      }
      await page.waitForSelector("input[type=search]", { timeout: 30000 });
      await hydrated(page);
      ok((await overflow(page)) <= 1, `no horizontal overflow: guide home ${tag}`);
      await snap("home");

      // search: accents ignored, words marked, no result message
      await page.fill("input[type=search]", "mat khau");
      await page.waitForSelector("mark", { timeout: 5000 }).catch(() => {});
      ok((await page.locator("mark").count()) > 0, `${tag}: search "mat khau" marks matching words`);
      await snap("search");
      await page.fill("input[type=search]", "zzzz");
      ok(await page.getByRole("status").filter({ hasText: /Không tìm thấy/ }).isVisible(), `${tag}: no-result message`);
      await page.fill("input[type=search]", "");

      // article
      await page.goto(`${base}/guide/vocab`);
      await page.waitForSelector("h1", { timeout: 30000 });
      ok((await page.locator("h1").innerText()).includes("Từ vựng"), `${tag}: article page shows its title`);
      ok((await page.locator('img[src*="vocab-"]:visible').count()) === 1, `${tag}: exactly one screenshot visible for the theme`);
      const loaded = await page.locator('img[src*="vocab-"]:visible').evaluate((img) => img.complete && img.naturalWidth > 0).catch(() => false);
      ok(loaded || (await page.locator('img[src*="vocab-"]:visible').scrollIntoViewIfNeeded().then(() => page.waitForTimeout(800)).then(() => page.locator('img[src*="vocab-"]:visible').evaluate((img) => img.naturalWidth > 0))), `${tag}: screenshot loads`);
      ok((await overflow(page)) <= 1, `no horizontal overflow: article ${tag}`);
      await snap("article");
      if (device === "desktop") {
        ok(await page.getByRole("navigation", { name: "Trong trang này" }).isVisible(), `${tag}: "Trong trang này" is visible`);
        ok(await page.getByRole("navigation", { name: "Mục lục" }).first().isVisible(), `${tag}: contents list is visible`);
      }
      if (theme === "light" && device === "desktop") {
        await page.getByRole("button", { name: "Có" }).click();
        ok(await page.getByText("Cảm ơn bạn đã góp ý.").isVisible(), "helpful? answer is thanked");
        await page.reload();
        ok(await page.getByText("Cảm ơn bạn đã góp ý.").waitFor({ timeout: 10000 }).then(() => true, () => false), "helpful? answer is remembered after reload");
      }

      // FAQ page
      await page.goto(`${base}/guide/faq`);
      await page.waitForSelector("details.group summary", { timeout: 30000 });
      ok((await page.locator("details.group summary").count()) >= 30, `${tag}: FAQ lists at least 30 questions`);
      await page.locator("details.group summary").first().click();
      ok(await page.locator("details.group[open] p").first().isVisible(), `${tag}: a question opens`);
      ok((await overflow(page)) <= 1, `no horizontal overflow: FAQ ${tag}`);
      await snap("faq");

      if (theme === "light" && device === "desktop") {
        await page.goto(`${base}/account/guide?s=vocab`);
        await page.waitForURL(/\/guide\/vocab$/, { timeout: 30000 });
        ok(true, "/account/guide?s=vocab redirects to /guide/vocab");
        await page.goto(`${base}/guide/nope`);
        await page.waitForSelector("text=/could not be found|404/", { timeout: 30000 }).catch(() => {});
        ok(/could not be found|404/.test(await page.locator("body").innerText()), "/guide/nope shows the not-found page");
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${created.id}`, { method: "DELETE" });
}
console.log(failures ? `${failures} FAILED` : "all ok");
process.exit(failures ? 1 : 0);
