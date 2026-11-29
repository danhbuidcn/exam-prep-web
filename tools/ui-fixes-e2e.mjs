// Browser test + screenshots for Q20 (AI tutor chat box, "Hôm nay" on wide screens) against a running app (web on $BASE + local Supabase).
// Creates a throwaway user. Checks: the chat input has no scrollbar for 1 line, grows up to 5 lines, then scrolls; the page has no
// horizontal overflow; "Hôm nay" uses the wide screen (two columns at >= 1024). Screenshots at 390 / 768 / 1440 × light / dark.
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (export from apps/web/.env.local). Exit code 1 on any failed check or console error.
// Usage: node tools/ui-fixes-e2e.mjs [--base http://localhost:3002] [--out docs/reviews/2026-11-28-ui-fixes] [--no-shots]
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

const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const base = flag("--base", "http://localhost:3002");
const outDir = flag("--out", "docs/reviews/2026-11-28-ui-fixes");
const shots = !args.includes("--no-shots");
const { NEXT_PUBLIC_SUPABASE_URL: sb, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!sb || !anon || !service) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(2);
}
if (shots) mkdirSync(outDir, { recursive: true });

let failures = 0;
const ok = (cond, message) => {
  if (!cond) failures++;
  console.log(`${cond ? "ok  " : "FAIL"} ${message}`);
};
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

const email = `ui-fixes-e2e-${randomUUID()}@example.com`;
const password = "ui-fixes-e2e-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId) { console.error("could not create user", created); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Lan" }) });

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const devices = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };
const chat = [
  { id: "m1", role: "user", text: "Mình hay mất điểm Coherence ở Writing Task 2. Làm sao cải thiện?" },
  { id: "m2", role: "model", text: "Coherence & Cohesion thường mất điểm vì hai lý do: mỗi đoạn có nhiều ý, và liên từ dùng máy móc.\n\n**1.** Mỗi đoạn thân bài chỉ một ý chính + một ví dụ.\n**2.** Chọn liên từ theo quan hệ (However, As a result) thay vì \"Firstly, Secondly\".\n**3.** Gạch dưới câu đầu mỗi đoạn: nối lại có thành dàn ý không?\n\nVí dụ: \"Remote work saves commuting time. As a result, employees can focus on their tasks.\"\n<meta>{\"actions\":[\"lessons\",\"error-log\"],\"suggest\":[\"Cho mình bài tập về liên từ\",\"Chữa giúp mình đoạn mở bài\"]}</meta>" },
];

async function open(device, theme) {
  const [width, height] = devices[device];
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (e) => ok(false, `pageerror at ${page.url()}: ${e.message.slice(0, 80)}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) ok(false, `console.error: ${m.text()}`); });
  await page.goto(`${base}/login`);
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
  return { context, page };
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const hydrated = (page) => page.waitForFunction(() => [...document.querySelectorAll("input,textarea")].every((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber"))), null, { timeout: 30000 });
const shot = async (page, name) => {
  if (!shots) return;
  await hydrated(page);
  await page.screenshot({ path: path.join(outDir, `${name}.png`) });
};
const goto = async (page, p, selector) => {
  await page.goto(`${base}${p}`);
  await page.waitForSelector(selector, { timeout: 60000 });
};
const box = (page, selector) => page.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null; }, selector);

try {
  for (const [device, theme] of [["desktop", "light"], ["desktop", "dark"], ["tablet", "light"], ["mobile", "light"], ["mobile", "dark"]]) {
    const { context, page } = await open(device, theme);
    const tag = `${device}-${theme}`;

    // ---- AI tutor: empty, then with a conversation ----
    await goto(page, "/ielts/tutor", "textarea");
    await hydrated(page);
    await shot(page, `tutor-empty-${tag}`);
    const input = page.locator("textarea");
    const state = () => input.evaluate((el) => ({ h: el.offsetHeight, scroll: el.scrollHeight > el.clientHeight, overflowY: getComputedStyle(el).overflowY }));
    let s = await state();
    ok(!s.scroll && s.h === 48, `${tag}: empty input is one line, 48px, no scrollbar (h=${s.h}, scroll=${s.scroll})`);
    await input.fill("Mình muốn hỏi về Writing");
    s = await state();
    ok(!s.scroll && s.h === 48, `${tag}: a short question stays one line without scrollbar (h=${s.h})`);
    await input.fill("dòng 1\ndòng 2\ndòng 3");
    s = await state();
    ok(!s.scroll && s.h > 48 && s.h <= 144, `${tag}: 3 lines grow the box (h=${s.h}) without scrollbar`);
    await input.fill(Array.from({ length: 9 }, (_, i) => `dòng ${i + 1}`).join("\n"));
    s = await state();
    ok(s.h === 144 && s.overflowY === "auto", `${tag}: 9 lines stop at 5 lines (h=${s.h}) and scroll`);
    await input.fill("");
    ok((await overflow(page)) <= 0, `${tag}: tutor has no horizontal overflow`);

    await page.evaluate(([id, list]) => localStorage.setItem(`s6.tutor.v1.${id}`, JSON.stringify(list)), [userId, chat]);
    await page.reload();
    await page.waitForSelector("[role=log] strong");
    await shot(page, `tutor-chat-${tag}`);
    ok((await page.locator("[role=log] strong").count()) >= 3, `${tag}: the conversation shows`);
    await page.evaluate((id) => localStorage.removeItem(`s6.tutor.v1.${id}`), userId);

    // ---- Hôm nay ----
    await goto(page, "/ielts/plan", "[data-testid=day-today]");
    await shot(page, `today-${tag}`);
    ok((await overflow(page)) <= 0, `${tag}: Hôm nay has no horizontal overflow`);
    if (device === "desktop") {
      const main = await box(page, "main");
      const today = await box(page, "[data-testid=day-today]");
      ok(today.w >= main.w * 0.9, `${tag}: Hôm nay fills the content width (${Math.round(today.w)} of ${Math.round(main.w)}px)`);
      const side = await box(page, "[data-testid=day-side]");
      ok(side && side.x > today.x + today.w * 0.5, `${tag}: Hôm nay has a right column`);
    }

    await goto(page, "/ielts/plan/road", "[data-testid=day-road]");
    await shot(page, `road-${tag}`);
    ok((await overflow(page)) <= 0, `${tag}: Lộ trình has no horizontal overflow`);
    await context.close();
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
console.log(failures ? `\n${failures} check(s) FAILED` : "\nall checks passed");
process.exit(failures ? 1 : 0);
