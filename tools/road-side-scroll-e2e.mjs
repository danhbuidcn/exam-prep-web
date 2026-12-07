// Q36d: the road screen has ONE scrollbar (the page): the right column does not scroll inside itself, the unit banner does not cover the first
// node, the top bar does not repeat what the right column shows. Also: no element in `(app)` main has its own vertical scrollbar (except the unit list).
// Needs local Supabase + the web app on BASE_URL (default http://localhost:3002); reads apps/web/.env.local.
// Usage: node tools/road-side-scroll-e2e.mjs [out-dir]   Exit 1 on any failed check.
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(readFileSync("apps/web/.env.local", "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3002";
const out = process.argv[2] ?? "/tmp/road-side-scroll";
mkdirSync(out, { recursive: true });
let failures = 0;
const ok = (c, m) => { if (!c) failures++; console.log(`${c ? "ok  " : "FAIL"} ${m}`); };
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `side-scroll-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  for (const [w, h, theme] of [[390, 844, "light"], [768, 1024, "light"], [1440, 900, "light"], [1440, 900, "dark"], [1920, 1080, "light"], [1920, 1080, "dark"]]) {
    const tag = `${w}/${theme}`;
    const page = await (await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme })).newPage();
    await page.goto(`${base}/login`);
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', "test-password-123");
    await page.click('button[type="submit"]');
    await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });
    await page.goto(`${base}/ielts/plan`, { waitUntil: "load" });
    await page.waitForSelector(".road .umap", { timeout: 20000 });
    await page.waitForTimeout(800);
    const nested = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((el) => {
      const s = getComputedStyle(el);
      return /auto|scroll/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1 && !el.closest(".upk");
    }).map((el) => el.className || el.tagName));
    ok(nested.length === 0, `${tag}: no inner vertical scrollbar in main ${nested.join(",")}`);
    ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1, `${tag}: no horizontal overflow`);
    const first = await page.evaluate(() => {
      const b = document.querySelector(".road .ubw")?.getBoundingClientRect();
      const n = document.querySelector(".road .umap .road-un")?.getBoundingClientRect();
      return { banner: b?.bottom ?? 0, node: n?.top ?? 0 };
    });
    ok(first.node >= first.banner - 1, `${tag}: banner (${Math.round(first.banner)}) does not cover the first node (${Math.round(first.node)})`);
    await page.screenshot({ path: path.join(out, `plan-${w}-${theme}-top.png`) });
    if (w >= 1024) {
      const vis = await page.evaluate(() => ["rband", "rms", "fl", "rtoday"].map((c) => { const e = document.querySelector(`.rtop .${c}`); return e && getComputedStyle(e).display !== "none"; }));
      ok(!vis.some(Boolean), `${tag}: top bar does not repeat band / milestone / streak / today goal`);
      const side = await page.locator(".road .rside").boundingBox();
      await page.mouse.move(side.x + side.width / 2, side.y + 40);
      const before = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(400);
      const after = await page.evaluate(() => scrollY);
      ok(after > before, `${tag}: wheel over the right column scrolls the page (${before} → ${after})`);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(300);
      const end = await page.evaluate(() => { const r = document.querySelector(".road .rside").getBoundingClientRect(); const last = document.querySelector(".road .rside .rcard:last-child").getBoundingClientRect(); return { bottom: last.bottom, vh: innerHeight, top: r.top }; });
      ok(end.bottom <= end.vh + 1, `${tag}: last card of the right column fully reachable (bottom ${Math.round(end.bottom)} ≤ ${end.vh})`);
      await page.screenshot({ path: path.join(out, `plan-${w}-${theme}-end.png`) });
    }
    const band = await page.evaluate(() => { const e = [...document.querySelectorAll(".road .rband, .road .rgc-h .rbig a")].find((x) => x.getClientRects().length); return e ? e.getBoundingClientRect().height : 0; });
    ok(band < 40, `${tag}: band chip stays on one line (${Math.round(band)}px)`);
    await page.context().close();
  }
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
console.log(failures ? `${failures} FAILED` : "all ok");
process.exit(failures ? 1 : 0);
