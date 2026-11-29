// Browser test + screenshots for Q28 (shadowing: add your own audio) against a running app (web on $BASE + local Supabase).
// Creates a throwaway user, adds a WAV through the form, opens the player, plays the first sentence, deletes the lesson.
// Usage: node tools/shadowing-upload-e2e.mjs --audio /path/own.wav [--base http://localhost:3002] [--out docs/reviews/2026-11-29-shadowing-upload]
// Needs NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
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
const base = flag("--base", "http://localhost:3002");
const outDir = flag("--out", "docs/reviews/2026-11-29-shadowing-upload");
const audio = flag("--audio");
const { NEXT_PUBLIC_SUPABASE_URL: sb, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
if (!audio || !sb || !service) { console.error("Need --audio and the Supabase env vars"); process.exit(2); }
mkdirSync(outDir, { recursive: true });

let failures = 0;
const ok = (cond, message) => { if (!cond) failures++; console.log(`${cond ? "ok  " : "FAIL"} ${message}`); };
const rest = (p, init = {}) => fetch(`${sb}${p}`, { ...init, headers: { apikey: service, Authorization: `Bearer ${service}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

const email = `shadow-e2e-${randomUUID()}@example.com`;
const password = "shadow-e2e-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId) { console.error("could not create user", created); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Lan" }) });

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
try {
  for (const [device, [width, height]] of Object.entries({ mobile: [390, 844], desktop: [1440, 900] })) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("pageerror", (e) => ok(false, `pageerror: ${e.message.slice(0, 120)}`));
    page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) ok(false, `console.error: ${m.text().slice(0, 120)}`); });
    await page.goto(`${base}/login`);
    await page.fill("#email", email);
    await page.fill("#password", password);
    await page.click("button[type=submit]");
    await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 90000 });

    await page.goto(`${base}/ielts/shadowing?kind=user`);
    await page.waitForSelector("[data-testid=own-add]", { timeout: 90000 });
    ok(true, `${device}: empty "Bài của bạn" tab shows the add button`);
    await page.waitForTimeout(1500);
    await page.click("[data-testid=own-add]");
    await page.setInputFiles("[data-testid=own-file]", audio);
    await page.fill("[data-testid=own-title]", `My talk ${device}`);
    await page.fill("[data-testid=own-transcript]", "Hello there. This is my own audio.\nSee you soon!");
    await page.screenshot({ path: `${outDir}/${device}-form.png` });
    await page.click("[data-testid=own-form] button[type=submit]");
    await page.waitForSelector(`article:has-text("My talk ${device}")`, { timeout: 60000 });
    ok(true, `${device}: lesson saved and listed`);
    ok((await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, `${device}: library has no horizontal overflow`);
    await page.screenshot({ path: `${outDir}/${device}-library.png` });

    await page.click(`article:has-text("My talk ${device}") a`);
    await page.waitForURL(/\/ielts\/shadowing\/us-/, { timeout: 60000 });
    await page.waitForSelector("text=Hello there.");
    ok(true, `${device}: player opens with the transcript`);
    await page.screenshot({ path: `${outDir}/${device}-player.png` });
    let audioFetched = false;
    page.on("response", (r) => { if (r.url().includes("/shadowing-user-audio/") && r.status() < 300) audioFetched = true; });
    await page.click("button[aria-label=Nghe]");
    await page.waitForTimeout(2500);
    const state = await page.evaluate(() => ({ playing: !!document.querySelector("button[aria-label='Tạm dừng']"), sentence: document.querySelector("[role=progressbar]")?.getAttribute("aria-label") }));
    console.log("     player state", JSON.stringify(state));
    ok(audioFetched, `${device}: the audio file was fetched from private Storage and played`);
    ok(state.sentence?.includes("1"), `${device}: player is on a sentence after pressing play`);

    await page.goto(`${base}/ielts/shadowing?kind=user`);
    const del = page.locator(`article:has-text("My talk ${device}") button`).last();
    await del.waitFor({ timeout: 60000 });
    await page.waitForTimeout(1500);
    await del.click();
    await del.click();
    await page.waitForSelector(`article:has-text("My talk ${device}")`, { state: "detached", timeout: 30000 });
    ok(true, `${device}: lesson deleted`);
    await context.close();
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
console.log(failures ? `${failures} FAILED` : "all ok");
process.exit(failures ? 1 : 0);
