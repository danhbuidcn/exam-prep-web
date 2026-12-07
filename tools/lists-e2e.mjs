// Browser test + screenshots for Q22 (long lists: search + filters + paging, docs/specs/design/lists.md) against a running app (web on $BASE + local Supabase).
// Creates a throwaway user. For every list route in LISTS: the toolbar is there, at most `max` items are rendered, the pager/“Xem thêm” works,
// a search narrows the list and writes `?q=`, a filter narrows it and writes its key, "Xoá bộ lọc" restores it, no horizontal overflow.
// Screenshots (390 / 1440 × light / dark) go to --out. Needs NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
// Usage: node tools/lists-e2e.mjs [--base http://localhost:3002] [--out docs/reviews/2026-11-29-lists] [--only groups,roots] [--no-shots]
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
const outDir = flag("--out", "docs/reviews/2026-11-29-lists");
const only = flag("--only")?.split(",");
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

const email = `lists-e2e-${randomUUID()}@example.com`;
const password = "lists-e2e-password-1";
const created = await (await rest("/auth/v1/admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true }) })).json();
const userId = created.id;
if (!userId) { console.error("could not create user", created); process.exit(2); }
await rest(`/rest/v1/profiles?user_id=eq.${userId}`, { method: "PATCH", body: JSON.stringify({ onboarded_at: new Date().toISOString(), display_name: "Lan" }) });

/** 45 open grammar mistakes spread over many lessons, so the list has several topics and needs "Xem thêm". Sets the search word and topic filter of its entry. */
async function seedGrammarMistakes() {
  const get = async (p) => (await rest(`/rest/v1/${p}`)).json();
  const [lessons, topics] = await Promise.all([get("grammar_lessons?select=id,topic_id,kind&kind=eq.lesson&limit=100"), get("grammar_topics?select=id,slug")]);
  const picked = [];
  for (const lesson of lessons.slice(0, 45)) {
    const [exercise] = await get(`grammar_exercises?select=id,prompt&lesson_id=eq.${lesson.id}&limit=1`);
    if (exercise) picked.push({ lesson, exercise });
  }
  await rest("/rest/v1/grammar_mistakes", { method: "POST", body: JSON.stringify(picked.map(({ lesson, exercise }) => ({ user_id: userId, exercise_ref: exercise.id, lesson_ref: lesson.id, user_answer: "x", wrong_count: 1 }))) });
  const cfg = LISTS.find((l) => l.id === "mistakes");
  const first = picked[0];
  cfg.search = (first.exercise.prompt.match(/[A-Za-z]{6,}/) ?? ["the"])[0];
  cfg.filter = ["topic", topics.find((t) => t.id === first.lesson.topic_id)?.slug];
}

/** 25 submitted attempts on the reading tests: half whole-test, half part practice. */
async function seedHistory() {
  // One "Test 1" and one other test, so the search "Test 1" narrows the list whatever order the API returns tests in.
  const pick = async (filter) => (await (await rest(`/rest/v1/tests?select=id,version&skill=eq.reading&limit=1&${filter}`)).json())[0];
  const tests = [await pick("title=like.*Test%201"), await pick("title=not.like.*Test%201")];
  const rows = Array.from({ length: 25 }, (_, i) => ({
    user_id: userId, program: "ielts", test_ref: tests[i % tests.length].id, content_version: tests[i % tests.length].version, mode: "practice", skill: "reading", parts: i % 2 ? [1] : [], status: "submitted",
    submitted_at: new Date(Date.now() - i * 86_400_000).toISOString(), elapsed_seconds: 600 + i, raw_score: 20 + (i % 10), max_score: 40,
  }));
  await rest("/rest/v1/attempts", { method: "POST", body: JSON.stringify(rows) });
}

/** One entry per list screen. `item`: selector of one list item; `max`: most items one render may have; `search`: a query with ≥ 1 and fewer hits than the list;
 *  `filter`: [key, value] that narrows the list; `paged`: "page" | "more" | null; `title`: file name of the screenshots. */
const LISTS = [
  { id: "groups", path: "/ielts/vocab?tab=groups", item: "[data-testid=list-card]", max: 12, search: "weddings", filter: ["cefr", "A2"], paged: "page", title: "l1-nhom-tu" },
  { id: "library", path: "/ielts/vocab?tab=lib", item: "[data-testid=word-card]", max: 30, search: "abandon", filter: ["cefr", "A1"], paged: "more", title: "l3-thu-vien-tu" },
  { id: "mine", path: "/ielts/vocab?tab=mine", item: "[data-testid=list-row]", max: 30, search: "nghia 1", filter: ["source", "dictation"], paged: "more", title: "l4-tu-cua-toi",
    seed: () => rest("/rest/v1/user_words", { method: "POST", body: JSON.stringify(Array.from({ length: 45 }, (_, i) => ({ user_id: userId, kind: "word", custom_text: `word-${String(i + 1).padStart(2, "0")}`, custom_meaning_vi: `nghĩa ${i + 1}`, source: i % 2 ? "dictation" : "manual" }))) }) },
  { id: "colloc", path: "/ielts/vocab?tab=colloc", item: "[data-testid=list-row]", max: 10, search: "academic", filter: ["topic", "education"], paged: "page", title: "l5-collocations" },
  { id: "phrasal", path: "/ielts/vocab?tab=phrasal", item: "[data-testid=list-row]", max: 10, search: "give up", filter: ["type", "separable"], paged: "page", title: "l6-phrasal-verbs" },
  { id: "dictation", path: "/ielts/dictation", item: "article", max: 12, search: "market", filter: ["level", "A1"], paged: "page", title: "l9-chinh-ta" },
  { id: "grammar", path: "/ielts/grammar", item: "[data-testid=list-card]", max: 100, search: "present", filter: ["skill", "speaking"], paged: null, title: "l8-chu-diem-ngu-phap" },
  { id: "mistakes", path: "/ielts/grammar/mistakes", item: "article", max: 30, search: "", filter: ["topic", ""], paged: "more", title: "l7-loi-sai-ngu-phap", seed: seedGrammarMistakes },
  { id: "shadowing", path: "/ielts/shadowing?q=a", item: "article", max: 24, search: "market", filter: ["level", "A2"], paged: "more", title: "l10-shadowing-xem-tat-ca" },
  { id: "tests", path: "/ielts/mock-tests?skill=listening&size=1", item: "[data-testid=list-grid] > *", max: 1, search: "Test 1", filter: null, paged: "page", title: "l11-de-thi-thu" },
  { id: "history", path: "/ielts/mock-tests?tab=history", item: "[data-testid=list-row]", max: 10, search: "Test 1", filter: ["mode", "practice"], paged: "page", title: "l12-lich-su-lam-bai", seed: seedHistory },
  { id: "writing", path: "/ielts/mock-tests?skill=writing&size=3", item: "[data-testid=list-grid] > a", max: 3, search: "Test 1", filter: ["type", "opinion"], paged: "page", title: "l13-viet-danh-sach-de" },
  { id: "speaking", path: "/ielts/mock-tests?skill=speaking&size=3", item: "[data-testid=list-grid] > a", max: 3, search: "Test 1", filter: ["topic", "p2_event"], paged: "page", title: "l14-noi-danh-sach-de" },
  { id: "errors", path: "/ielts/error-log", item: "[data-testid=list-frame] ul > li", max: 10, search: "Test 1", filter: null, paged: "page", title: "l16-nhat-ky-loi", seed: seedHistory },
  { id: "samples", path: "/ielts/samples?size=2", item: "[data-testid=list-grid] > a", max: 2, search: "letter", filter: ["type", "t2"], paged: "page", title: "l17-mau-bai" },
  { id: "sounds", path: "/ielts/pronunciation/sounds", item: "tr[data-sound]", max: 48, search: "sh", filter: ["family", "vowel"], paged: null, title: "l20-bang-44-am" },
  { id: "roots", path: "/ielts/vocab?tab=groups&type=root", item: "[data-testid=list-card]", max: 12, search: "chạy", filter: ["cefr", "B1"], paged: "page", title: "l2-goc-tu" },
];

const seeded = new Set();
for (const cfg of LISTS.filter((l) => l.seed && (!only || only.includes(l.id)))) {
  if (seeded.has(cfg.seed)) continue; // two lists can share one seed (history + error log)
  seeded.add(cfg.seed);
  await cfg.seed();
}

/** Screens whose list needs graded Writing/Speaking work to fill: here only that they render (empty state) without errors. The list itself is covered by the API tests. */
const SMOKE = [
  { id: "feedback", path: "/ielts/feedback", selector: "h1" },
  { id: "notifications", path: "/ielts/dashboard/notifications", selector: "[data-testid=notif-empty], [data-testid=list-frame]" },
];

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const devices = { mobile: [390, 844], desktop: [1440, 900] };

async function open(device, theme) {
  const [width, height] = devices[device];
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.on("pageerror", (e) => ok(false, `pageerror at ${page.url()}: ${e.message.slice(0, 1800)}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) ok(false, `console.error: ${m.text()}`); });
  await page.goto(`${base}/login`);
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click("button[type=submit]");
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
  return { context, page };
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const hydrated = (page) => page.waitForFunction(() => [...document.querySelectorAll("input,select")].every((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber"))), null, { timeout: 60000 });
const countOf = async (page, sel) => page.locator(sel).count();
const totalOf = async (page) => Number(((await page.locator("[data-testid=list-count]").first().innerText()).match(/[\d.,]+/) ?? ["0"])[0].replace(/[.,]/g, ""));

async function checkList(page, cfg, device, theme) {
  const tag = `${cfg.id}/${device}-${theme}`;
  await page.goto(`${base}${cfg.path}`);
  await page.waitForSelector("[data-testid=list-frame]", { timeout: 90000 });
  await hydrated(page);
  const total = await totalOf(page);
  const shown = await countOf(page, cfg.item);
  ok(shown > 0 && shown <= cfg.max, `${tag}: renders ${shown} items (≤ ${cfg.max}) of ${total}`);
  ok((await countOf(page, "[data-testid=list-search]")) === 1, `${tag}: search box`);
  ok((await overflow(page)) <= 0, `${tag}: no horizontal overflow`);
  if (shots) await page.screenshot({ path: path.join(outDir, `${cfg.title}-${device}-${theme}.png`) });
  if (shots && device === "mobile" && theme === "light" && (await countOf(page, "[data-testid=list-pager], [data-testid=list-more]"))) {
    await page.locator("[data-testid=list-pager], [data-testid=list-more]").first().scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.screenshot({ path: path.join(outDir, `${cfg.title}-foot-${device}-${theme}.png`) });
  }
  if (theme !== "light" || device !== "desktop") return;

  // paging
  if (cfg.paged === "page" && total > cfg.max) {
    ok((await countOf(page, "[data-testid=list-pager]")) === 1, `${tag}: pager present for ${total} items`);
    const firstBefore = await page.locator(cfg.item).first().innerText();
    await page.getByRole("button", { name: /^Trang 2$/ }).click();
    await page.waitForURL(/page=2/, { timeout: 30000 });
    await page.waitForFunction(([sel, before]) => document.querySelector(sel)?.textContent !== before, [cfg.item, firstBefore]);
    ok((await page.locator(cfg.item).first().innerText()) !== firstBefore, `${tag}: page 2 shows other items`);
    ok((await countOf(page, cfg.item)) <= cfg.max, `${tag}: page 2 has ≤ ${cfg.max} items`);
    await page.goto(`${base}${cfg.path}${cfg.path.includes("?") ? "&" : "?"}page=9999`);
    await page.waitForSelector("[data-testid=list-frame]");
    ok((await countOf(page, cfg.item)) > 0, `${tag}: a page past the end shows the last page`);
    await page.goto(`${base}${cfg.path}`);
    await page.waitForSelector("[data-testid=list-frame]");
    await hydrated(page);
  }
  if (cfg.paged === "more" && total > cfg.max) {
    const before = await countOf(page, cfg.item);
    await page.getByRole("button", { name: /Xem thêm/ }).click();
    await page.waitForFunction(([sel, n]) => document.querySelectorAll(sel).length > n, [cfg.item, before], { timeout: 30000 });
    ok((await countOf(page, cfg.item)) > before, `${tag}: "Xem thêm" adds items`);
  }

  // search
  const box = page.locator("[data-testid=list-search]");
  await box.fill(cfg.search);
  await page.waitForURL(/[?&]q=/, { timeout: 30000 });
  await page.waitForFunction((t) => Number(((document.querySelector("[data-testid=list-count]")?.textContent ?? "").match(/[\d.,]+/) ?? ["0"])[0].replace(/[.,]/g, "")) !== t, total, { timeout: 30000 });
  const hits = await totalOf(page);
  ok(hits >= 1 && hits < total, `${tag}: search "${cfg.search}" narrows ${total} → ${hits}`);
  ok(await page.locator("[data-testid=list-count]").first().isVisible(), `${tag}: result line visible`);
  await page.getByRole("button", { name: "Xoá bộ lọc" }).click();
  await page.waitForFunction((t) => Number(((document.querySelector("[data-testid=list-count]")?.textContent ?? "").match(/[\d.,]+/) ?? ["0"])[0].replace(/[.,]/g, "")) === t, total, { timeout: 30000 });
  ok(!page.url().includes("q="), `${tag}: "Xoá bộ lọc" clears the search`);

  // nothing found
  await box.fill("zzzzqqqq");
  await page.waitForSelector("[data-testid=list-nomatch]", { timeout: 30000 });
  ok(true, `${tag}: no-match message`);
  await page.getByRole("button", { name: "Xoá bộ lọc" }).last().click();
  await page.waitForSelector("[data-testid=list-nomatch]", { state: "detached", timeout: 30000 });
  await page.waitForFunction(() => !location.search.includes("q="), null, { timeout: 30000 });
  await page.waitForSelector(cfg.item, { timeout: 30000 });

  // filter
  if (cfg.filter) {
    const [key, value] = cfg.filter;
    const toggle = page.locator("[data-testid=filters-toggle]"); // lists with collapsed filters (groups)
    if ((await toggle.count()) && !(await page.locator(`[data-testid=filter-${key}]`).count())) await toggle.click();
    const select = page.locator(`[data-testid=filter-${key}] select`);
    if (await select.isVisible()) await select.selectOption(value);
    else await page.locator(`[data-testid=filter-${key}] button`, { hasText: value }).first().click(); // ≤ 5 short values are pills on 768+
    await page.waitForURL(new RegExp(`${key}=`), { timeout: 30000 });
    await page.waitForFunction((t) => Number(((document.querySelector("[data-testid=list-count]")?.textContent ?? "").match(/[\d.,]+/) ?? ["0"])[0].replace(/[.,]/g, "")) !== t, total, { timeout: 30000 });
    const narrowed = await totalOf(page);
    ok(narrowed >= 1 && narrowed < total, `${tag}: filter ${key}=${value} narrows ${total} → ${narrowed}`);
    await page.getByRole("button", { name: "Xoá bộ lọc" }).click();
    await page.waitForFunction((t) => Number(((document.querySelector("[data-testid=list-count]")?.textContent ?? "").match(/[\d.,]+/) ?? ["0"])[0].replace(/[.,]/g, "")) === t, total, { timeout: 30000 });
    ok(!page.url().includes(`${key}=`), `${tag}: "Xoá bộ lọc" clears the filter`);
  }
}

try {
  for (const [device, theme] of [["desktop", "light"], ["desktop", "dark"], ["mobile", "light"], ["mobile", "dark"]]) {
    const { context, page } = await open(device, theme); globalThis.__lastPage = page;
    for (const cfg of LISTS.filter((l) => !only || only.includes(l.id))) await checkList(page, cfg, device, theme);
    for (const cfg of SMOKE.filter((l) => !only || only.includes(l.id))) {
      await page.goto(`${base}${cfg.path}`);
      await page.waitForSelector(cfg.selector, { timeout: 60000 });
      ok((await overflow(page)) <= 0, `${cfg.id}/${device}-${theme}: renders without horizontal overflow`);
    }
    await context.close();
  }
} catch (error) {
  failures++;
  console.log(`FAIL unexpected: ${String(error?.stack ?? error).slice(0, 600)}`);
  console.log(`  at url: ${globalThis.__lastPage?.url?.()}`);
} finally {
  await browser.close();
  await rest(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
}
console.log(failures ? `\n${failures} check(s) failed` : "\nall checks passed");
process.exit(failures ? 1 : 0);
