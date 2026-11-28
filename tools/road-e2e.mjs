// Browser test + screenshots of the learning road (F11) against a running app (web on $BASE + local Supabase).
// Creates a throwaway user, walks the road (new learner → skip placement → finish a step → next step opens), sentence and
// paragraph writing from the road, the milestone check (miss → retry unit → miss again → pass), and takes screenshots at
// 390 / 768 / 1440 × light / dark. Needs AI_PROVIDER=fake on the app for the writing feedback. Exit code 1 on any failed check, horizontal overflow or console error.
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY. One browser, no parallel runs.
// Usage: node tools/road-e2e.mjs [--base http://localhost:3011] [--out docs/reviews/2026-11-20-road-tiers] [--no-shots]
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
const base = flag("--base", "http://localhost:3011");
const outDir = flag("--out", "docs/reviews/2026-11-20-road-tiers");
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

// ---- throwaway user ----
const email = `road-e2e-${randomUUID()}@example.com`;
const password = "road-e2e-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId) { console.error("could not create user", created); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Road Tester" }) });
const session = await (await fetch(`${sb}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: anon, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })).json();
const api = (method, p, body) => fetch(`${base}/api/v1${p}`, { method, headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).then((r) => r.json());

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const devices = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };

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
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
// Playwright hides the caret with an inline style on inputs; taken before React hydrates (slow first compile in dev),
// that style becomes a hydration mismatch. Wait until React owns every input first.
const hydrated = (page) => page.waitForFunction(() => [...document.querySelectorAll("input,textarea")].every((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber"))), null, { timeout: 30000 });
const shot = async (page, name) => {
  if (!shots) return;
  await hydrated(page);
  await page.screenshot({ path: path.join(outDir, `${name}.png`) });
};

try {
  // ---- 1. A new learner lands on the road ----
  {
    const { context, page } = await open("desktop", "light");
    await page.goto(`${base}/ielts/plan/map`);
    await page.waitForURL(/\/ielts\/plan\/map/, { timeout: 30000 });
    ok(true, "the road map opens");
    await page.waitForSelector("[data-testid=road]");
    ok((await page.locator('[data-testid=road] [data-state=current]').count()) === 1, "exactly one current step");
    ok((await page.locator('[data-state=locked]').count()) === 9, "the other 9 steps of unit 1 are locked");
    ok((await page.locator("[data-testid=road-side] [data-item=diag]").count()) === 1, "right column offers the placement check first");
    ok((await page.locator("[data-testid=road-today]").innerText()).includes("1"), "top bar says 1 item is enough today");
    const firstHref = await page.locator("[data-testid=road-side] [data-item]").nth(1).locator("a").getAttribute("href");
    ok(/from=road&node=u1s1i1/.test(firstHref ?? ""), `item link carries from=road&node (${firstHref})`);

    // Locked step: toast, nothing opens.
    await page.locator('[data-state=locked]').first().click();
    await page.waitForSelector("[data-sonner-toast]");
    ok(true, "locked step shows a toast");

    // Skip the placement check.
    await page.getByRole("button", { name: /Bỏ qua kiểm tra đầu vào/ }).click();
    await page.waitForFunction(() => !document.querySelector("[data-testid=road-side] [data-item=diag]"));
    ok(true, "placement check skipped");
    await context.close();
  }

  // ---- 2. Finish every item of step 1 → step 2 opens (result screens report the item) ----
  {
    const road = await api("GET", "/ielts/road");
    const keys = road.current.steps[0].items.map((i) => i.id);
    ok(keys.length >= 2, `step 1 has ${keys.length} items`);
    ok(road.current.steps[0].items.every((i) => i.href && i.href.includes("from=road&node=")), "every item of step 1 has a deep link");
    console.log("deep links:", road.current.steps[0].items.map((i) => i.href).join("  "));

    const { context, page } = await open("desktop", "light");
    const check = await api("POST", "/ielts/grammar/check", { restart: true });
    ok(Boolean(check.id), "grammar check created for the result screen");
    let last = "";
    for (const [i, key] of keys.entries()) {
      await page.goto(`${base}/ielts/grammar/check/result?id=${check.id}&from=road&node=${key}`);
      await page.waitForSelector("[data-testid=road-finish] a", { timeout: 15000 });
      await page.waitForFunction(() => !document.querySelector("[data-testid=road-finish]")?.textContent?.includes("…"), null, { timeout: 15000 });
      last = await page.locator("[data-testid=road-finish]").innerText();
      if (i === 0) ok(/Đạt hôm nay/.test(last) && new RegExp(`1/${keys.length} mục`).test(last), `first item: goal of the day + 1/${keys.length} (${last.replace(/\n/g, " | ")})`);
    }
    ok(/Xong Bước 1 · mở Bước 2/.test(last), `last item: step done, next opened (${last.replace(/\n/g, " | ")})`);
    await shot(page, "road-18-result-back-desktop-light");
    await page.click("[data-testid=road-back]");
    await page.waitForURL(/\/ielts\/plan$/);
    await page.goto(`${base}/ielts/plan/map`);
    await page.waitForSelector("[data-state=current]");
    ok((await page.locator("[data-testid=step-2]").getAttribute("data-state")) === "current", "back on the road: step 2 is current");
    ok((await page.locator("[data-testid=step-1]").getAttribute("data-state")) === "done", "step 1 is done");
    await page.waitForSelector("[data-sonner-toast]");
    ok(/Bước 1/.test(await page.locator("[data-sonner-toast]").first().innerText()), "toast says step 1 is done");
    ok((await page.locator("[data-testid=road-streak]").innerText()).trim() === "1", "streak is 1");
    ok((await page.locator("[data-testid=road-today]").innerText()).includes("Đạt hôm nay"), "today's goal shows as met");
    await context.close();
  }

  // ---- 3. Take screens opened from the road: exit goes back to the road ----
  {
    // A learner placed in the "format" tier (unit 14) has Reading, Writing and check items; "precision" (unit 29) adds
    // Listening and Speaking. Unit 14, not 13: this walk finishes the unit, and the milestone part below expects unit 13 open.
    const placeAt = (unit) => rest(`/rest/v1/ielts_profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ road_start_unit: unit }) });
    await placeAt(14);
    const road = await api("GET", "/ielts/road");
    ok(road.current.index === 14, "start unit 14: the road opens on unit 14");
    const formatItems = road.current.steps.flatMap((s) => s.items).filter((i) => i.kind === "reading" || i.kind === "listening");
    ok(formatItems.length > 0 && formatItems.every((i) => i.questionType), `format tier: every Reading/Listening item names its question type (${[...new Set(formatItems.map((i) => i.questionType))].join(", ")})`);
    const { context, page } = await open("desktop", "light");
    const kinds = ["reading", "listening", "writing_t1", "writing_t2", "speaking", "grammar_check", "weekly_check"];
    const seen = new Set();
    // Only the current step's items carry a link: walk each unit step by step (finishing each through the API)
    // and open the first linked item of each kind.
    for (const unitNo of [14, 29]) {
      if (unitNo !== 14) await placeAt(unitNo);
      for (let guard = 0; guard < 11 && seen.size < kinds.length; guard++) {
        const unit = await api("GET", `/ielts/road/units/${unitNo}`);
        const step = unit.steps.find((s) => s.state === "current");
        if (!step) break;
        for (const item of step.items) {
          if (!kinds.includes(item.kind) || seen.has(item.kind) || !item.href) continue;
          seen.add(item.kind);
          if (item.kind === "speaking") ok(/parts=1,2,3/.test(item.href), `precision tier: speaking opens all 3 parts (${item.href})`);
          await page.goto(`${base}${item.href}`);
          await page.waitForLoadState("domcontentloaded");
          const exit = page.locator("header a[aria-label='Lộ trình'], header button[aria-label='Lộ trình']");
          await exit.first().waitFor({ timeout: 15000 }).catch(() => {});
          ok((await exit.count()) > 0, `${item.kind}: exit button is "Lộ trình" (${item.href})`);
        }
        for (const item of step.items.filter((i) => !i.done)) await api("POST", `/ielts/road/items/${item.id}/done`);
      }
    }
    ok(seen.size === kinds.length, `every take screen was opened from the road (missing: ${kinds.filter((k) => !seen.has(k)).join(", ") || "none"})`);
    await context.close();
  }

  await rest(`/rest/v1/ielts_profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ road_start_unit: 1 }) });

  // ---- 4. Screenshots: 3 sizes × light/dark ----
  for (const [device] of Object.entries(devices)) {
    for (const theme of ["light", "dark"]) {
      const { context, page } = await open(device, theme);
      await page.goto(`${base}/ielts/plan/map`);
      await page.waitForSelector("[data-testid=road]");
      await page.waitForTimeout(500);
      ok((await overflow(page)) <= 0, `${device}-${theme}: no horizontal overflow on the road`);
      await shot(page, `road-01-duong-${device}-${theme}`);
      if (device !== "desktop") {
        await page.locator("[data-testid=step-2]").click();
        await page.waitForSelector(".upop");
        ok((await overflow(page)) <= 0, `${device}-${theme}: no overflow with the step popover`);
        await shot(page, `road-02-the-buoc-${device}-${theme}`);
        await page.keyboard.press("Escape");
        ok((await page.locator(".upop").count()) === 0, `${device}-${theme}: Esc closes the popover`);
      }
      await page.locator("[data-testid=unit-banner]").click();
      await page.waitForSelector(".upk");
      await shot(page, `road-03-danh-sach-chang-${device}-${theme}`);
      await page.locator("[data-unit='3']").click();
      await page.waitForSelector("[data-testid=step-21]");
      ok((await page.locator("[data-testid=step-21]").getAttribute("data-state")) === "locked", `${device}-${theme}: future unit previews locked`);
      await shot(page, `road-04-chang-sau-${device}-${theme}`);
      await page.goto(`${base}/ielts/plan/week`);
      await page.waitForSelector("[data-testid=road-list]");
      ok((await overflow(page)) <= 0, `${device}-${theme}: no horizontal overflow on the list view`);
      await shot(page, `road-05-danh-sach-${device}-${theme}`);
      await context.close();
    }
  }

  // ---- 5. Foundation: sentence / paragraph writing opened from the road (S4 F9) ----
  {
    await rest(`/rest/v1/ielts_profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ road_start_unit: 3 }) });
    let road = await api("GET", "/ielts/road");
    ok(road.current.key === "3", `start unit 3: foundation (${road.current.key})`);
    for (const item of road.current.steps[0].items.filter((i) => !i.done)) await api("POST", `/ielts/road/items/${item.id}/done`);
    road = await api("GET", "/ielts/road");
    const short = road.current.steps.flatMap((s) => s.items).find((i) => i.kind === "writing_sentence" && i.href);
    ok(Boolean(short) && /\/ielts\/writing\/short\?mode=sentence&unit=3&from=road&node=u3s2i3/.test(short.href), `step 2 links sentence writing (${short?.href})`);
    const SENTENCES = "Last weekend I go to the beach with my family. She help her mother at home every day. In the evening we watched a long film at home.";
    const PARAGRAPH =
      "The person who I admire most is my aunt Lan, a nurse in Hanoi. She works in a hospital which is always busy, and she always help her patients with a smile. " +
      "Last year, when my grandfather was ill, she stayed with him every night after work. She even cooked his favourite soup and read the newspaper to him. " +
      "She also teaches me how to stay calm when things go wrong at school or at home. I admire her because she is kind, patient and hard-working.";
    for (const [device] of Object.entries(devices)) {
      for (const theme of ["light", "dark"]) {
        const tag = `${device}-${theme}`;
        const { context, page } = await open(device, theme);
        await page.goto(`${base}${short.href}`);
        await page.waitForSelector("[data-testid=sw-text]");
        ok((await page.locator("header button[aria-label='Lộ trình']").count()) === 1, `${tag}: short writing exits to "Lộ trình"`);
        ok(await page.locator("[data-testid=sw-submit]").isDisabled(), `${tag}: submit is off while empty`);
        ok((await overflow(page)) <= 0, `${tag}: no overflow on sentence writing`);
        await shot(page, `sw-01-viet-cau-trong-${tag}`);
        await page.fill("[data-testid=sw-text]", SENTENCES.split(". ").slice(0, 2).join(". ") + ".");
        ok((await page.locator("[data-testid=sw-count]").innerText()).includes("2/3"), `${tag}: counts 2/3 sentences`);
        await shot(page, `sw-02-viet-cau-dang-go-${tag}`);
        await page.fill("[data-testid=sw-text]", SENTENCES);
        await page.locator("[data-testid=sw-submit]").click();
        await page.waitForSelector("[data-testid=sw-sentences]", { timeout: 30000 });
        await page.waitForSelector("[data-testid=road-finish] a", { timeout: 15000 });
        await page.waitForFunction(() => !document.querySelector("[data-testid=road-finish]")?.textContent?.includes("…"), null, { timeout: 15000 }).catch(async () => {
          ok(false, `${tag}: road finish still saving: ${(await page.locator("[data-testid=road-finish]").innerText()).replace(/\n/g, " | ")}`);
        });
        ok((await page.locator("[data-testid=sw-sentences] > li").count()) === 3, `${tag}: one comment per sentence`);
        ok((await page.locator("[data-testid=sw-sentences] del").count()) >= 1, `${tag}: a mistake is struck through`);
        ok((await overflow(page)) <= 0, `${tag}: no overflow on the result`);
        await shot(page, `sw-03-viet-cau-ket-qua-${tag}`);
        await page.goto(`${base}/ielts/writing/short?mode=paragraph&unit=9`);
        await page.waitForSelector("[data-testid=sw-text]");
        await page.fill("[data-testid=sw-text]", PARAGRAPH.split(". ").slice(0, 3).join(". ") + ".");
        await shot(page, `sw-04-viet-doan-dang-go-${tag}`);
        await page.fill("[data-testid=sw-text]", PARAGRAPH);
        await page.locator("[data-testid=sw-submit]").click();
        await page.waitForSelector("[data-testid=sw-sentences]", { timeout: 30000 });
        ok((await page.getByText(/Cấu trúc đoạn/).count()) >= 1, `${tag}: paragraph result has the structure card`);
        ok((await overflow(page)) <= 0, `${tag}: no overflow on the paragraph result`);
        await shot(page, `sw-05-viet-doan-ket-qua-${tag}`);
        await context.close();
      }
    }
  }

  // ---- 6. Milestone check: trophy, exam-mode test, miss → retry unit, miss again → ideas, pass → next milestone ----
  {
    await rest(`/rest/v1/ielts_profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ road_start_unit: 12, target_overall: 7 }) });
    const finishUnit = async (key) => {
      for (let guard = 0; guard < 12; guard++) {
        const unit = await api("GET", `/ielts/road/units/${key}`);
        const step = unit.steps.find((s) => s.state === "current");
        const open = step ? step.items.filter((i) => !i.done && i.kind !== "milestone_check") : [];
        if (!open.length) return;
        for (const item of open) await api("POST", `/ielts/road/items/${item.id}/done`);
      }
    };
    const finishExam = () => rest("/rest/v1/attempts", { method: "POST", body: JSON.stringify({ user_id: userId, program: "ielts", mode: "exam", status: "submitted", submitted_at: new Date(Date.now() + 1000).toISOString() }) });
    await finishUnit("12");
    const road = await api("GET", "/ielts/road");
    const trophy = road.current.steps.at(-1);
    ok(trophy.type === "milestone" && trophy.state === "current", "unit 12 done: the trophy is the current step");

    for (const [device] of Object.entries(devices)) {
      for (const theme of ["light", "dark"]) {
        const tag = `${device}-${theme}`;
        const { context, page } = await open(device, theme);
        await page.goto(`${base}/ielts/plan/map`);
        await page.waitForSelector(`[data-testid=step-${trophy.no}]`);
        await page.waitForTimeout(400);
        ok((await overflow(page)) <= 0, `${tag}: no overflow with the trophy`);
        await shot(page, `ms-01-cup-sang-${tag}`);
        if (device !== "desktop") await page.locator(`[data-testid=step-${trophy.no}]`).click();
        await page.waitForSelector("[data-testid=milestone-conds]");
        // The right column is in the DOM at every width (hidden below 1024); count the card the learner sees.
        const card = device === "desktop" ? "[data-testid=road-side]" : ".upop";
        ok((await page.locator(`${card} [data-testid=milestone-conds] li`).count()) === 3, `${tag}: the trophy card lists the 3 conditions`);
        await shot(page, `ms-02-the-cup-${tag}`);
        await page.goto(`${base}/ielts/plan/milestone/1`);
        await page.waitForSelector("[data-testid=milestone-exam]");
        ok((await page.locator("[data-testid=milestone-exam]").getAttribute("href")) === "/ielts/exam", `${tag}: "Làm đề Chế độ thi" goes to exam mode`);
        ok((await overflow(page)) <= 0, `${tag}: no overflow on the milestone page`);
        await shot(page, `ms-03-truoc-de-thi-${tag}`);
        await context.close();
      }
    }

    // Miss: the words are short → a retry unit after unit 12.
    await finishExam();
    const grade = async (name, expect) => {
      const { context, page } = await open("desktop", "light");
      await page.goto(`${base}/ielts/plan/milestone/1`);
      await page.locator("[data-testid=milestone-grade]").click();
      await page.waitForSelector(`[data-testid=${expect}]`, { timeout: 30000 });
      ok(true, `graded: ${expect}`);
      await shot(page, `${name}-desktop-light`);
      await page.goto(`${base}/ielts/plan/map`);
      await page.waitForSelector("[data-testid=milestone-card]");
      ok(true, "back on the road: the result card shows once");
      await shot(page, `${name}-duong-desktop-light`);
      await context.close();
    };
    await grade("ms-04-chua-dat", "milestone-retry");
    let map = await api("GET", "/ielts/road");
    ok(map.current.key === "m1r1" && map.header.retrying, `the road moved to the retry unit (${map.current.key})`);
    for (const [device] of Object.entries(devices)) {
      for (const theme of ["light", "dark"]) {
        const tag = `${device}-${theme}`;
        const { context, page } = await open(device, theme);
        await page.goto(`${base}/ielts/plan/milestone/1`);
        await page.waitForSelector("[data-testid=milestone-retry]");
        ok((await overflow(page)) <= 0, `${tag}: no overflow on the missed result`);
        await shot(page, `ms-05-ket-qua-chua-dat-${tag}`);
        await page.goto(`${base}/ielts/plan/map`);
        await page.waitForSelector("[data-testid=unit-banner]");
        ok(/chặng ôn luyện/iu.test(await page.locator("[data-testid=unit-banner]").innerText()), `${tag}: the banner names the retry unit`);
        await shot(page, `ms-06-chang-on-luyen-${tag}`);
        await page.locator("[data-testid=unit-banner]").click();
        await page.waitForSelector("[data-unit='m1r1']");
        await shot(page, `ms-07-danh-sach-co-on-luyen-${tag}`);
        await page.locator("[data-unit='12']").click();
        await page.waitForSelector(`[data-testid=step-${trophy.no}].retry`);
        ok(true, `${tag}: the old trophy waits for the retake`);
        await shot(page, `ms-08-cup-lam-lai-${tag}`);
        await context.close();
      }
    }

    // Miss again → ideas card; then meet the 3 conditions and pass.
    await finishUnit("m1r1");
    await finishExam();
    await grade("ms-09-chua-dat-lan-2", "milestone-suggest");
    await finishUnit("m1r2");
    await rest(`/rest/v1/ielts_profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ current_band: 6 }) });
    const words = await (await rest("/rest/v1/user_words", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(Array.from({ length: 2500 }, (_, i) => ({ user_id: userId, custom_text: `e2e-word-${i}`, source: "manual" }))) })).json();
    await rest("/rest/v1/srs_cards", { method: "POST", body: JSON.stringify(words.map((w) => ({ user_id: userId, user_word_id: w.id, direction: "recognition", state: "review" }))) });
    await finishExam();
    await grade("ms-10-dat", "milestone-next");
    map = await api("GET", "/ielts/road");
    ok(map.current.key === "13" && map.header.milestone === 2, `passed: the road opens unit 13 of milestone 2 (${map.current.key})`);
    for (const [device] of Object.entries(devices)) {
      for (const theme of ["light", "dark"]) {
        const { context, page } = await open(device, theme);
        await page.goto(`${base}/ielts/plan/milestone/1`);
        await page.waitForSelector("[data-testid=milestone-next]");
        ok((await overflow(page)) <= 0, `${device}-${theme}: no overflow on the passed result`);
        await shot(page, `ms-11-ket-qua-dat-${device}-${theme}`);
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
console.log(failures ? `${failures} failure(s)` : "road-e2e: OK");
process.exit(failures ? 1 : 0);
