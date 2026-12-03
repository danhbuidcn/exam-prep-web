// Screenshots for the user guide (/guide): runs the real app with a throwaway learner and writes
// apps/web/public/guide/<article>-light.webp and -dark.webp (1200x750, 150 KB at most). Re-run it after the UI changes.
// Numbered red frames mark what the text talks about (1 = the menu item that opens the screen, 2 = the page title or tabs).
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (export from apps/web/.env.local) and the app running.
// Usage: node tools/guide-shots.mjs [--base http://localhost:3002] [--out apps/web/public/guide] [--only today,road]
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

const require = createRequire(import.meta.url);
const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) {
    try { return require(id); } catch { /* try next */ }
  }
  console.error("playwright-core not found: run npm install, or set PW_CORE=/path/to/node_modules/playwright-core");
  process.exit(2);
})();
const sharp = require("sharp");

const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = flag("--base", "http://localhost:3002");
const outDir = flag("--out", "apps/web/public/guide");
const only = flag("--only")?.split(",");
const { NEXT_PUBLIC_SUPABASE_URL: sb, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !anon || !service) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

// article id → route (ids come from GUIDE_IMAGES in apps/web/src/lib/guide-content.ts)
const SHOTS = {
  today: "/ielts/plan",
  road: "/ielts/plan/map",
  vocab: "/ielts/vocab",
  grammar: "/ielts/grammar",
  dictation: "/ielts/dictation",
  pron: "/ielts/pronunciation",
  mock: "/ielts/mock-tests",
  tools: "/ielts/tools",
  errorlog: "/ielts/error-log",
  progress: "/ielts/stats",
  account: "/settings",
};

const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });
const email = `guide-shots-${randomUUID()}@example.com`;
const password = "guide-shots-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId) { console.error("could not create user", created); process.exit(2); }

const marker = (page, items) =>
  page.evaluate((list) => {
    list.forEach(({ rect, n }) => {
      const frame = document.createElement("div");
      frame.setAttribute("data-guide-mark", "");
      frame.style.cssText = `position:absolute;z-index:99999;pointer-events:none;border:3px solid #e11d48;border-radius:10px;left:${rect.x + scrollX - 4}px;top:${rect.y + scrollY - 4}px;width:${rect.width + 8}px;height:${rect.height + 8}px`;
      const badge = document.createElement("span");
      badge.textContent = String(n);
      badge.style.cssText = "position:absolute;left:-12px;top:-12px;width:24px;height:24px;border-radius:50%;background:#e11d48;color:#fff;font:700 14px/24px system-ui;text-align:center";
      frame.append(badge);
      document.body.append(frame);
    });
  }, items);

let failures = 0;
const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
try {
  await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Minh" }) });
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width: 1200, height: 750 }, colorScheme: theme, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("theme", "system"));
    await page.goto(`${base}/login`);
    await page.fill("#email", email);
    await page.fill("#password", password);
    await page.click("button[type=submit]");
    await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
    for (const [id, route] of Object.entries(SHOTS)) {
      if (only && !only.includes(id)) continue;
      const response = await page.goto(`${base}${route}`);
      await page.waitForLoadState("networkidle").catch(() => {});
      await page.addStyleTag({ content: "nextjs-portal,[data-nextjs-toast]{display:none!important}" });
      if (!response || response.status() >= 400 || page.url().includes("/login")) { failures++; console.log(`FAIL ${id} ${theme}: HTTP ${response?.status()} ${page.url()}`); continue; }
      const targets = [['aside a[aria-current="page"]', 1], ['main h1, main [role="tablist"]', 2]];
      const items = [];
      for (const [selector, n] of targets) {
        const box = await page.locator(selector).first().boundingBox({ timeout: 2000 }).catch(() => null);
        if (box) items.push({ rect: box, n });
        else console.log(`warn ${id} ${theme}: nothing for ${selector}`);
      }
      await marker(page, items);
      const png = await page.screenshot({ type: "png" });
      let quality = 80, webp;
      do { webp = await sharp(png).webp({ quality, effort: 6 }).toBuffer(); quality -= 10; } while (webp.length > 150 * 1024 && quality > 20);
      const file = path.join(outDir, `${id}-${theme}.webp`);
      await sharp(webp).toFile(file);
      if (webp.length > 150 * 1024) { failures++; console.log(`FAIL ${file}: ${webp.length} bytes`); }
      else console.log(`ok   ${file} ${(webp.length / 1024).toFixed(0)} KB`);
      await page.evaluate(() => document.querySelectorAll("[data-guide-mark]").forEach((el) => el.remove()));
    }
    await context.close();
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
process.exit(failures ? 1 : 0);
