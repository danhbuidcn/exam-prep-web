// Click-through test of the F9 word-group screens against a running web app (default http://localhost:3099)
// and local Supabase with the pilot groups seeded (node content/scripts/word-groups/seed.mjs).
// Usage: node apps/web/scripts/e2e-vocab-groups.mjs [--shots dir]      VW=390 VH=844 for a phone-sized run
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3099";
const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });
const dark = process.env.THEME === "dark";

const visible = (locator, timeout = 10000) => locator.first().waitFor({ timeout }).then(() => true, () => false);
let checks = 0;
const ok = (cond, message) => {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${message}`);
};

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const content = admin;
const email = `e2e-vocab-${Date.now()}@example.com`;
const password = "test-password-123";
const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);
if (dark) await admin.from("user_settings").update({ theme: "dark" }).eq("user_id", created.user.id);

/** Right answers of a group, read from the Content DB (the page shuffles the options). */
async function truth(slug) {
  const { data: g } = await content.from("word_groups").select("*").eq("slug", slug).single();
  const { data: words } = await content.from("words").select("id, lemma, entry").in("id", g.word_ids);
  const byId = new Map(words.map((w) => [w.id, w]));
  return { group: g, words: g.word_ids.map((id) => byId.get(id)) };
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
let page;
try {
  const context = await browser.newContext({ viewport: { width: Number(process.env.VW ?? 1440), height: Number(process.env.VH ?? 900) }, colorScheme: dark ? "dark" : "light" });
  page = await context.newPage();
  page.setDefaultTimeout(Number(process.env.E2E_TIMEOUT ?? 15000));
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const tag = `${process.env.VW ?? 1440}${dark ? "-dark" : ""}`;
  const shot = async (name) => shotsDir && (await page.screenshot({ path: path.join(shotsDir, `s3-vocab-${name}-${tag}.png`), fullPage: true }));
  const noSideScroll = async (label) => ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), `no sideways scroll: ${label}`);

  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });

  // ── Tab "Nhóm từ" ──────────────────────────────────────────────────────────────
  await page.goto(`${base}/ielts/vocab`);
  ok(await visible(page.getByTestId("today-block")), "today block");
  ok(await visible(page.getByText("0/2 việc")), "0/2 tasks at the start");
  ok((await page.getByTestId("group-next").count()) === 1, "exactly one next group");
  ok(await visible(page.getByTestId("root-card")), "root card for -pend-");
  ok((await page.getByTestId("soon").count()) === 0, "no coming-soon block");
  ok(await visible(page.getByRole("link", { name: "Bắt đầu học" })), "main button learns the group when nothing is due");
  await shot("groups");
  await noSideScroll("groups");
  await page.getByRole("link", { name: "Gốc từ", exact: true }).click();
  await page.waitForURL(/type=root/);
  ok((await page.getByTestId("group-next").count()) + (await page.getByTestId("group-todo").count()) >= 2, "root filter lists the root groups");
  await shot("groups-root");
  ok((await page.getByTestId("soon").count()) === 0, "no coming-soon block on the roots filter");

  // ── Root overview + full entry ─────────────────────────────────────────────────
  await page.getByTestId("root-card").click();
  await page.waitForURL(/\/ielts\/vocab\/root\/pend$/);
  ok(await visible(page.getByTestId("root-hero").getByText("-pend-")), "root hero");
  ok((await page.getByTestId("root-table").locator("li").count()) === 14, "14 words in the table");
  await shot("root");
  await noSideScroll("root overview");
  await page.getByTestId("root-table").getByRole("link", { name: /suspend/ }).first().click();
  await page.waitForURL(/\/ielts\/vocab\/word\/suspend$/);
  ok(await visible(page.getByText("Cấu tạo và vì sao ra nghĩa này")), "entry shows how the word is built");
  ok(await visible(page.getByRole("link", { name: "Học nhóm" })), "entry links to its group");
  await shot("word");
  await noSideScroll("word entry");

  // ── A group session (all answers right) ────────────────────────────────────────
  async function playGroup(slug, { shots = false } = {}) {
    const { group, words } = await truth(slug);
    const ex = group.exercises;
    const right = (x) => x.options[x.answer];
    const seen = [];
    for (let guard = 0; guard < 60; guard++) {
      const kind = await page.locator('[data-testid^="group-step-"]').first().getAttribute("data-testid").then((v) => v.replace("group-step-", ""), () => null);
      if (!kind) { await page.waitForTimeout(150); continue; }
      if (seen.at(-1) !== kind) seen.push(kind);
      if (kind === "done") break;
      const next = page.getByRole("button", { name: /^(Tiếp|Bắt đầu)$/ });
      if (shots && (seen.length <= 3 || kind === "match" || kind === "fill")) await shot(`session-${kind}`);
      if (kind === "passage") {
        await page.getByTestId("passage-text").getByRole("button").first().click();
        ok(await visible(page.getByRole("dialog")), "passage word opens the entry dialog");
        await page.getByRole("dialog").getByRole("button", { name: "Đóng" }).first().click();
        await page.getByRole("button", { name: "Xem bản dịch" }).click();
        await next.click();
      } else if (kind === "match") {
        for (const w of words) {
          await page.getByRole("button", { name: w.lemma, exact: true }).click();
          await page.getByRole("button", { name: w.entry.senses[0].definition_en, exact: true }).click();
        }
        ok(await visible(page.getByText("Đã nối đủ")), "match completes");
        await next.click();
      } else if (["fill", "coll", "form", "recall"].includes(kind)) {
        const escaped = right(ex[kind]).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        await page.getByRole("button", { name: new RegExp(`^(\\d\\s*)?${escaped}$`) }).click();
        ok(await visible(page.getByText("Đúng rồi")), `${kind}: right answer accepted`);
        await next.click();
      } else if (kind === "listen") {
        // a wrong answer stays editable: hint first, no answer yet, "Thử lại" checks again
        await page.getByLabel("Gõ từ bạn nghe được").fill("zzzz");
        await page.getByRole("button", { name: "Kiểm tra" }).click();
        ok(await visible(page.getByText(/Gợi ý: bắt đầu bằng/)), "listen: first wrong answer gives a hint");
        ok((await page.getByText(/Đáp án:/).count()) === 0 && (await page.getByLabel("Gõ từ bạn nghe được").isEditable()), "listen: answer hidden, box still editable");
        await page.getByLabel("Gõ từ bạn nghe được").fill(ex.listen.answer);
        await page.getByRole("button", { name: "Thử lại" }).click();
        ok(await visible(page.getByText("Đúng rồi")), "listen: typed answer accepted");
        await next.click();
      } else if (kind === "write") {
        await page.getByLabel("Câu của bạn").fill("This sentence has no group word.");
        await page.getByRole("button", { name: "Kiểm tra" }).click();
        ok(await visible(page.getByText(/ít nhất 2 từ của nhóm/)), "write: needs 2 group words");
        await page.getByRole("button", { name: "Bỏ qua" }).click();
      } else {
        await next.click();
      }
    }
    ok(seen.includes("hook") && seen.includes("passage") && seen.includes("card") && seen.includes("match") && seen.at(-1) === "done", `session steps: ${seen.join(" › ")}`);
    return seen;
  }

  const firstSlug = await page.goto(`${base}/ielts/vocab`).then(() => page.getByTestId("group-next").getAttribute("href")).then((h) => h.split("/").pop());
  await page.getByTestId("group-next").click();
  await page.waitForURL(/\/ielts\/vocab\/group\//);
  ok(await visible(page.getByTestId("group-step-hook")), "hook step");
  await shot("hook");
  await noSideScroll("hook");
  await playGroup(firstSlug, { shots: true });
  ok(await visible(page.getByText("+25 XP")), "group gives +25 XP");
  ok(await visible(page.getByText("100%")), "all right on the first try");
  ok(await visible(page.getByRole("link", { name: "Học nhóm tiếp theo" })), "next group offered");
  await shot("done");
  await noSideScroll("done");

  // Results: groups, my words, review
  await page.goto(`${base}/ielts/vocab`);
  ok(await visible(page.getByText("1/2 việc")), "today block counts the finished group");
  ok((await page.getByTestId("group-done").count()) === 1, "one finished group");
  await page.goto(`${base}/ielts/vocab?tab=mine`);
  ok(await visible(page.getByText("Nhóm từ").first()), "my words has the group source");
  await shot("mine");
  await page.goto(`${base}/ielts/vocab?tab=review`);
  ok(await visible(page.getByTestId("review-card")), "review tab");
  await shot("review");
  await noSideScroll("review tab");
  await page.goto(`${base}/ielts/vocab?tab=lib`);
  ok(await visible(page.getByRole("button", { name: /^Lưu / })), "library tab");
  await noSideScroll("library");

  // Review with context sentences: make the new cards due, then answer
  await admin.from("srs_cards").update({ due: new Date(Date.now() - 60000).toISOString() }).eq("user_id", created.user.id);
  await page.goto(`${base}/ielts/vocab?tab=review`);
  ok(await visible(page.getByText(/từ đến hạn/)), "words are due");
  await page.goto(`${base}/ielts/vocab/review?kind=review`);
  let sawContext = false;
  for (let i = 0; i < 40; i++) {
    if (await page.getByRole("heading", { name: "Hoàn thành" }).count()) break;
    const nextButton = page.getByRole("button", { name: "Tiếp · Enter" });
    if (await page.getByTestId("context-sentence").count()) {
      sawContext = true;
      if (i < 3) await shot("review-session");
      await page.keyboard.press("1");
      await nextButton.waitFor();
      await nextButton.click();
    } else if (await page.locator("main kbd").count()) {
      await page.keyboard.press("1");
      await nextButton.waitFor();
      await nextButton.click();
    } else if (await page.getByLabel("Gõ từ").count()) {
      await page.getByRole("button", { name: "Mình không biết" }).click();
      await nextButton.waitFor();
      await nextButton.click();
    } else if (await page.getByRole("button", { name: "Lật" }).count()) {
      await page.getByRole("button", { name: "Lật" }).click();
      await page.getByRole("button", { name: /^Nhớ/ }).click();
      await nextButton.waitFor();
      await nextButton.click();
    } else if (await page.getByLabel("Câu của bạn").count()) {
      await page.getByRole("button", { name: "Bỏ qua" }).click();
      await nextButton.waitFor();
      await nextButton.click();
    } else {
      await page.waitForTimeout(150);
    }
  }
  ok(sawContext, "recognition cards show the word in a context sentence");
  ok(await visible(page.getByRole("heading", { name: "Hoàn thành" })), "review reaches the summary");

  // ── From the road ──────────────────────────────────────────────────────────────
  const { data: signed } = await createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } }).auth.signInWithPassword({ email, password });
  const token = signed.session.access_token;
  await fetch(`${base}/api/v1/ielts/road/skip-diagnostic`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  const road = await (await fetch(`${base}/api/v1/ielts/road`, { headers: { Authorization: `Bearer ${token}` } })).json();
  const item = road.current.steps[0].items.find((i) => i.kind === "vocab_new") ?? road.current.steps[0].items.find((i) => i.kind === "vocab_review");
  ok(Boolean(item), "road step 1 has a vocab item");
  ok(item.href.includes("from=road&node="), "road link carries the node");
  await page.goto(`${base}${item.href.replace("kind=review", "kind=new")}`);
  await page.waitForURL(/\/ielts\/vocab\/group\/.*from=road&node=/);
  ok(await visible(page.getByRole("link", { name: "Lộ trình" }).or(page.getByText("Lộ trình").first())), "exit leads to the road");
  const roadSlug = new URL(page.url()).pathname.split("/").pop();
  await playGroup(roadSlug);
  ok(await visible(page.getByTestId("road-finish")), "road finish shows after the group");
  ok(await visible(page.getByTestId("road-back")), "back to the road button");
  await shot("done-road");

  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`F9 vocab groups e2e ALL OK ${checks}`);
} catch (e) {
  if (page) await page.screenshot({ path: "/tmp/e2e-vocab-fail.png", fullPage: true }).catch(() => {});
  console.error(`at ${page?.url()}`);
  throw e;
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
