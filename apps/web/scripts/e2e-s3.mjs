// Click-through test of the S3 screens (vocabulary, grammar, dictation) against a running web app
// (default http://localhost:3099) and local Supabase with seeded content.
// Usage: node apps/web/scripts/e2e-s3.mjs [--shots dir]      VW=390 VH=844 for a phone-sized run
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
const seedDir = path.join(here, "../../../content/seed");
const seed = (f) => JSON.parse(readFileSync(path.join(seedDir, f), "utf8"));

const visible = (locator, timeout = 10000) => locator.first().waitFor({ timeout }).then(() => true, () => false);
let checks = 0;
const ok = (cond, message) => {
  checks += 1;
  if (!cond) throw new Error(`FAILED: ${message}`);
};

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `e2e-s3-${Date.now()}@example.com`;
const password = "test-password-123";
const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);

const browser = await chromium.launch({ channel: "chrome", headless: true });
let page;
try {
  const context = await browser.newContext({ viewport: { width: Number(process.env.VW ?? 1280), height: Number(process.env.VH ?? 900) } });
  page = await context.newPage();
  page.setDefaultTimeout(Number(process.env.E2E_TIMEOUT ?? 15000)); // raise on a busy machine
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const shot = async (name) => shotsDir && (await page.screenshot({ path: path.join(shotsDir, `${name}${process.env.VW ? `-${process.env.VW}` : ""}.png`), fullPage: true }));

  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 });

  // ── Vocabulary: library, search, save ─────────────────────────────────────────
  await page.goto(`${base}/ielts/vocab`);
  ok(await visible(page.getByRole("button", { name: "Lưu abandon", exact: true })), "library lists words");
  await shot("vocab-library");
  await page.getByPlaceholder("Tìm từ").fill("zzzzqq");
  ok(await visible(page.getByText("Không có từ nào khớp")), "search with no match");
  await page.getByRole("button", { name: "Xoá bộ lọc" }).click();
  for (const word of ["abandon", "ability", "able"]) {
    await page.getByRole("button", { name: `Lưu ${word}`, exact: true }).click();
    ok(await visible(page.getByRole("button", { name: `Bỏ lưu ${word}`, exact: true })), `saved ${word}`);
  }
  await page.goto(`${base}/ielts/vocab`);
  ok(await visible(page.getByRole("link", { name: "Học từ mới (3)" }).or(page.getByRole("button", { name: "Học từ mới (3)" }))), "today strip offers 3 new words");

  // Decks, phrases
  await page.goto(`${base}/ielts/vocab?tab=decks`);
  ok(await visible(page.getByText("Học 10").first()), "decks are listed");
  await shot("vocab-decks");
  await page.goto(`${base}/ielts/vocab?tab=colloc`);
  ok(await visible(page.getByText(/\d+ cụm/).first()), "collocation topics");
  await page.goto(`${base}/ielts/vocab?tab=phrasal`);
  ok(await visible(page.getByText("Dùng được trong Task 2").first()), "phrasal verbs with usage tag");
  await page.goto(`${base}/ielts/vocab?tab=ideas`);
  ok(await visible(page.getByText("Ủng hộ").first()), "ideas grouped for / against");
  await shot("vocab-ideas");

  // My words: list, add a list, edit, delete
  await page.goto(`${base}/ielts/vocab?tab=mine`);
  ok(await visible(page.getByText("Từ của tôi · 3")), "my words shows 3");
  await page.getByRole("button", { name: "+ Thêm từ" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Một danh sách").click();
  await dialog.getByLabel("Danh sách từ").fill("about\nqwertish - nghĩa thử\nabandon");
  await dialog.getByRole("button", { name: "Kiểm tra" }).click();
  ok(await visible(dialog.getByText("Có trong thư viện · 1")), "preview: 1 in the library");
  ok(await visible(dialog.getByText("Không có (lưu là Tự thêm) · 1")), "preview: 1 custom");
  ok(await visible(dialog.getByText("Đã lưu (bỏ qua) · 1")), "preview: 1 already saved");
  await shot("vocab-add-list");
  await dialog.getByRole("button", { name: "Lưu 2 từ" }).click();
  ok(await visible(page.getByText("Từ của tôi · 5")), "my words shows 5 after the import");
  await shot("vocab-mine");

  // Study the new words: every exercise type the queue gives us
  await page.goto(`${base}/ielts/vocab/review?kind=new`);
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    if (await page.getByRole("heading", { name: "Hoàn thành" }).count()) break;
    const nextButton = page.getByRole("button", { name: "Tiếp · Enter" });
    if (await nextButton.count()) {
      await nextButton.click();
    } else if (await page.getByRole("button", { name: "Lật" }).count()) {
      seen.add("flip");
      await page.getByRole("button", { name: "Lật" }).click();
      await page.getByRole("button", { name: /^Nhớ/ }).click();
      await nextButton.waitFor();
    } else if (await page.locator("main kbd").count()) {
      seen.add("choice");
      if (seen.size === 1) await shot("vocab-session-choice");
      await page.keyboard.press("1");
      await nextButton.waitFor();
    } else if (await page.getByLabel("Gõ từ").count()) {
      seen.add("typing");
      await page.getByRole("button", { name: "Xem gợi ý" }).click();
      ok(await visible(page.getByText("Gợi ý:")), "typing hint shows letters");
      await page.getByRole("button", { name: "Mình không biết" }).click();
      await nextButton.waitFor();
      ok(await visible(page.getByText("Chưa đúng")), "giving up counts as wrong");
    } else if (await page.getByLabel("Câu của bạn").count()) {
      seen.add("sentence");
      await page.getByRole("button", { name: "Bỏ qua" }).click();
      await nextButton.waitFor();
    } else {
      await page.waitForTimeout(150);
    }
  }
  ok(await visible(page.getByRole("heading", { name: "Hoàn thành" })), "session reaches the summary");
  ok(await visible(page.getByText("+25 XP")), "session gives +25 XP");
  ok(seen.size >= 2, `session mixes exercise types (${[...seen].join(", ")})`);
  await shot("vocab-session-done");
  await page.goto(`${base}/ielts/vocab/review`);
  ok(await visible(page.getByText(/Hôm nay đã xong/)), "nothing due right after learning");

  // ── Grammar: overview → topic → lesson → practice ─────────────────────────────
  await page.goto(`${base}/ielts/grammar`);
  ok(await visible(page.getByText("0/71 bài đã xong")), "grammar overview counts lessons");
  await shot("grammar-overview");
  await page.getByRole("link", { name: /^To be & There is\/are/ }).first().click();
  await page.waitForURL(/\/ielts\/grammar\/to-be$/);
  await shot("grammar-topic");
  await page.locator('a[href="/ielts/grammar/to-be/1"]').click();
  await page.waitForURL(/\/ielts\/grammar\/to-be\/1$/);
  ok(await visible(page.getByText(/^Thẻ 1\/\d+$/)), "lesson opens as cards");
  await page.getByRole("radio", { name: "Cả bài" }).click();
  ok(await visible(page.getByText("Trọng tâm:")), "whole-lesson view shows the focus line");
  await shot("grammar-lesson");
  await page.getByRole("link", { name: "Bắt đầu" }).click();
  await page.waitForURL(/\/to-be\/1\/practice$/);

  const exercises = seed("grammar/a1a2/to-be.json").lessons[0].exercises;
  const total = exercises.length;
  for (let i = 0; i < total; i++) {
    await page.getByText(`${i + 1}/${total}`).first().waitFor().catch(async (e) => { throw new Error(`question ${i + 1}/${total} never showed: ${(await page.locator("body").innerText()).replace(/\n+/g, " | ").slice(0, 300)}\n${e.message}`); });
    const prompt = (await page.locator("p.font-medium").first().innerText()).trim();
    const exercise = exercises.find((e) => e.prompt === prompt);
    ok(Boolean(exercise), `question ${i + 1} matches the seed (${prompt})`);
    const wrongOnPurpose = i === 0;
    if (exercise.type === "recognition") {
      const right = "ABCD".indexOf(exercise.answers[0]);
      await page.getByRole("radio").nth(wrongOnPurpose ? (right + 1) % 4 : right).click();
      await page.getByRole("button", { name: /^Kiểm tra/ }).click();
    } else if (exercise.already_correct) {
      await page.getByRole("button", { name: "Câu đã đúng" }).click();
    } else {
      await page.getByLabel("Câu trả lời").fill(wrongOnPurpose ? "zzz" : exercise.answers[0]);
      await page.getByRole("button", { name: /^Kiểm tra/ }).click();
    }
    const status = page.getByRole("status");
    await status.waitFor();
    if (wrongOnPurpose) {
      ok(await visible(status.getByText("✕ Chưa đúng")), "wrong answer is marked wrong");
      await shot("grammar-practice-wrong");
    } else {
      ok(await visible(status.getByText("✓ Chính xác"), 3000), `question ${i + 1} is correct (${prompt})`);
      if (i === 1) ok(await visible(status.getByText("+10 XP")), "first correct answer gives +10 XP");
    }
    await status.getByRole("button").click();
  }
  ok(await visible(page.getByText(`${total - 1}/${total} đúng`)), "practice summary counts correct answers");
  await shot("grammar-practice-done");

  // Mistakes: one open mistake → practise it → gone
  await page.goto(`${base}/ielts/grammar/mistakes`);
  ok(await visible(page.getByText("1 câu vẫn còn sai")), "mistakes page lists the wrong answer");
  await shot("grammar-mistakes");
  await page.getByRole("link", { name: /^Luyện/ }).first().click();
  await page.waitForURL(/mistakes\/practice/);
  {
    const prompt = (await page.locator("p.font-medium").first().innerText()).trim();
    const exercise = exercises.find((e) => e.prompt === prompt);
    if (exercise.type === "recognition") await page.getByRole("radio").nth("ABCD".indexOf(exercise.answers[0])).click();
    else await page.getByLabel("Câu trả lời").fill(exercise.answers[0]);
    await page.getByRole("button", { name: /^Kiểm tra/ }).click();
    ok(await visible(page.getByRole("status").getByText("✓ Chính xác")), "mistake answered correctly");
    await page.getByRole("status").getByRole("button").click();
  }
  await page.getByRole("link", { name: "Về Lỗi sai" }).click();
  ok(await visible(page.getByText("Chưa có lỗi sai nào")), "fixed mistake leaves the list");

  // Gap check: "I don't know" for every question → stops at the first tier → map
  await page.goto(`${base}/ielts/grammar/check`);
  await shot("grammar-check-intro");
  await page.getByRole("button", { name: "Bắt đầu" }).or(page.getByRole("link", { name: "Bắt đầu" })).first().click();
  await page.waitForURL(/\/grammar\/check\/run/);
  for (let i = 0; i < 80; i++) {
    if (await page.getByRole("heading", { name: /^Xong tầng/ }).count()) break;
    const dontKnow = page.getByRole("radio", { name: "Tôi không biết" });
    if ((await dontKnow.count()) && (await dontKnow.getAttribute("aria-checked")) !== "true") {
      await dontKnow.click();
      // The "n/N" counter in the header is the one thing that changes with every question (the first <p> is now a fixed header label).
      const counter = await page.getByText(/^\d+\/\d+$/).first().innerText().catch(() => "");
      await page.getByRole("button", { name: "Tiếp", exact: true }).click();
      await page.waitForFunction((before) => {
        const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /^\d+\/\d+$/.test((e.textContent ?? "").trim()));
        return document.querySelector("h1") || !el || before === "" || el.textContent.trim() !== before;
      }, counter).catch(() => {});
    }
    await page.waitForTimeout(120);
  }
  ok(await visible(page.getByText("Chưa đủ 80%, dừng ở tầng này.")), "below 80% stops at this tier");
  await shot("grammar-check-tier-done");
  await page.getByRole("link", { name: "Xem bản đồ" }).click();
  await page.waitForURL(/\/grammar\/check\/result/);
  ok(await visible(page.getByText("Bản đồ ngữ pháp")), "gap map is shown");
  ok(await visible(page.getByText("🎯 Bắt đầu tại đây")), "map suggests where to start");
  await shot("grammar-check-map");

  // ── Dictation: list → full mode, 8 sentences → summary ────────────────────────
  const lesson = seed("dictation/a1-01-at-the-market.json");
  const wordsOf = (text) => text.split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "")).filter(Boolean);
  await page.goto(`${base}/ielts/dictation`);
  const startLinks = page.locator('a[aria-label^="Bắt đầu · "]');
  await startLinks.first().waitFor();
  ok((await startLinks.count()) === 30, `30 dictation lessons (${await startLinks.count()})`);
  await shot("dictation-list");
  await page.locator(`a[aria-label="Bắt đầu · ${lesson.title_vi}"]`).click();
  await page.waitForURL(/\/ielts\/dictation\/[0-9a-f-]{36}\?mode=full/);
  // C1: the page (HTML + data) carries no sentence text or translation before a check.
  await page.getByText(`Câu 1/${lesson.sentences.length}`).first().waitFor();
  const html = await page.content();
  ok(!lesson.sentences.some((s) => html.includes(s.text) || html.includes(s.vi)), "no sentence text in the page before checking");
  // The server audio file plays (no browser voice): the button turns to Stop, then back, with no error.
  await page.getByRole("button", { name: "Phát", exact: true }).click();
  ok(await visible(page.getByRole("button", { name: "Dừng", exact: true }), 5000), "sentence audio starts");
  ok(await visible(page.getByRole("button", { name: "Phát", exact: true }), 15000), "sentence audio ends");
  ok(!(await page.getByText("Không phát được âm thanh").isVisible()), "no audio error");
  for (const [i, sentence] of lesson.sentences.entries()) {
    await page.getByText(`Câu ${i + 1}/${lesson.sentences.length}`).first().waitFor();
    const words = wordsOf(sentence.text);
    const boxes = page.getByLabel(/^Từ \d+$/);
    ok((await boxes.count()) === words.length, `sentence ${i + 1}: one box per word (${await boxes.count()} vs ${words.length})`);
    // Digits typed as words must still count ("6" = "six"); the first sentence is typed with one wrong word.
    // Sentence 2: one hint from the server (first letter), counted there: all correct = 9 XP.
    if (i === 1) {
      await boxes.nth(1).click();
      await page.getByRole("button", { name: "Gợi ý", exact: true }).click();
      ok(await visible(page.locator(`input[aria-label="Từ 2"][value="${words[1].charAt(0)}"]`)), "hint fills the first letter");
    }
    for (const [k, word] of words.entries()) await boxes.nth(k).fill(i === 0 && k === 0 ? "xx" : word === "6" ? "six" : word);
    if (i === 0) await shot("dictation-run");
    await page.getByRole("button", { name: "Chấm · Enter" }).click();
    ok(await visible(page.getByText(new RegExp(`Đúng ${i === 0 ? words.length - 1 : words.length}/${words.length} từ`))), `sentence ${i + 1} graded`);
    ok(await visible(page.getByText(sentence.text, { exact: true })), `sentence ${i + 1}: text shown after the check`);
    if (i === 1) ok(await visible(page.getByText(`Đúng ${words.length}/${words.length} từ · +9 XP`)), "a hint costs 15% XP");
    if (i === 0) await shot("dictation-graded");
    await page.getByRole("button", { name: i === lesson.sentences.length - 1 ? "Xem tổng kết" : "Câu tiếp" }).click();
  }
  ok(await visible(page.getByText(`Tổng kết · ${lesson.title_vi}`)), "dictation summary");
  ok(await visible(page.getByText("Từ sai")), "summary lists wrong words");
  await shot("dictation-summary");
  await page.getByRole("button", { name: "Lưu từ sai vào Từ của tôi" }).click();
  ok(await visible(page.getByText("Đã lưu từ sai vào Từ của tôi")), "wrong words saved to my words");

  // Blanks mode: only the key words are empty
  const firstLessonUrl = page.url();
  await page.getByText("Bài tiếp", { exact: true }).click();
  await page.waitForURL((u) => u.toString() !== firstLessonUrl && /\/ielts\/dictation\/[0-9a-f-]{36}\?mode=full/.test(u.toString()));
  await page.goto(page.url().replace("mode=full", "mode=blanks"));
  const second = seed("dictation/a1-02-my-family.json");
  ok(await visible(page.getByLabel(/^Từ \d+$/)), "blanks mode shows boxes");
  ok((await page.getByLabel(/^Từ \d+$/).count()) === second.sentences[0].blanks.length, "blanks mode: one box per key word");
  await shot("dictation-blanks");

  // Review settings: turning every exercise off is refused
  await page.goto(`${base}/ielts/vocab`);
  await page.getByRole("button", { name: "Cài đặt ôn tập" }).first().click();
  const settingsDialog = page.getByRole("dialog");
  await settingsDialog.getByRole("checkbox").first().waitFor();
  for (const box of await settingsDialog.getByRole("checkbox").all()) if (await box.isEnabled() && (await box.isChecked())) await box.click();
  ok(await visible(settingsDialog.getByText("Bật ít nhất 1 loại bài tập")), "turning off every exercise shows an error");
  await shot("vocab-settings-error");
  await settingsDialog.getByRole("checkbox").first().click();
  ok(!(await settingsDialog.getByText("Bật ít nhất 1 loại bài tập").count()), "error clears once one exercise is on");
  await page.keyboard.press("Escape");

  // Import limit: 501 lines are refused, 500 are accepted
  await page.goto(`${base}/ielts/vocab?tab=mine`);
  await page.getByRole("button", { name: "+ Thêm từ" }).click();
  const addDialog = page.getByRole("dialog");
  await addDialog.getByText("Tải file", { exact: true }).click();
  const fileInput = addDialog.locator('input[type="file"]');
  const lines = (n) => Array.from({ length: n }, (_, i) => `wordx${i} - nghĩa ${i}`).join("\n");
  await fileInput.setInputFiles({ name: "words.txt", mimeType: "text/plain", buffer: Buffer.from(lines(501)) });
  ok(await visible(addDialog.getByText("Tối đa 500 từ mỗi lần")), "501 lines: 'Tối đa 500 từ mỗi lần'");
  await shot("vocab-add-too-many");
  await fileInput.setInputFiles({ name: "words.txt", mimeType: "text/plain", buffer: Buffer.from(lines(500)) });
  ok(await visible(addDialog.getByText("Không có (lưu là Tự thêm) · 500")), "500 lines are accepted and previewed");
  ok(!(await addDialog.getByText("Tối đa 500 từ mỗi lần").count()), "the 500-line file shows no limit error");
  await page.keyboard.press("Escape");

  // Edit a meaning, then delete the word
  await page.goto(`${base}/ielts/vocab?tab=mine`);
  const row = page.locator("section > div", { hasText: "qwertish" }).first();
  await row.getByRole("button", { name: "Sửa", exact: true }).click();
  const editDialog = page.getByRole("dialog");
  ok(await visible(editDialog.getByText("Sửa nghĩa")), "edit dialog opens");
  await editDialog.getByLabel("Nghĩa tiếng Việt").fill("nghĩa đã sửa");
  await editDialog.getByRole("button", { name: "Lưu", exact: true }).click();
  ok(await visible(page.getByText("Đã lưu nghĩa")), "meaning saved");
  ok(await visible(page.locator("section > div", { hasText: "nghĩa đã sửa" })), "new meaning shows in the list");
  await page.locator("section > div", { hasText: "qwertish" }).first().getByRole("button", { name: "Xoá", exact: true }).click();
  const confirm = page.getByRole("dialog");
  ok(await visible(confirm.getByText("Xoá từ?")), "delete asks for confirmation");
  await shot("vocab-delete-confirm");
  await confirm.getByRole("button", { name: "Xoá", exact: true }).click();
  ok(await visible(page.getByText("Đã xoá qwertish")), "word deleted");
  ok(await visible(page.getByText("Từ của tôi · 5")), "my words shows 5 after the delete (6 incl. the dictation word)");

  // Grammar lesson language: Vietnamese ↔ English, remembered after reload
  await page.goto(`${base}/ielts/grammar/to-be/1`);
  await page.getByRole("radio", { name: "Cả bài" }).click();
  const langGroup = () => page.getByRole("radiogroup", { name: "Ngôn ngữ giải thích" });
  await langGroup().waitFor();
  const body = () => page.locator("main section").first().innerText();
  await langGroup().getByRole("radio", { name: "Tiếng Việt" }).click();
  const viText = await body();
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/ielts/grammar/to-be/1")); // the server action that stores the language
  await langGroup().getByRole("radio", { name: "English" }).click();
  await page.waitForFunction((before) => document.querySelector("main section")?.textContent !== before, viText);
  const enText = await body();
  ok(enText !== viText, "switching to English changes the lesson text");
  await shot("grammar-lesson-en");
  await saved;
  await page.reload();
  ok(await visible(langGroup().locator('[role="radio"][aria-checked="true"]', { hasText: "English" }), 10000), "English is remembered after reload");
  ok((await body()) === enText, "lesson text stays English after reload");
  await langGroup().getByRole("radio", { name: "Tiếng Việt" }).click();
  ok((await body()) === viText, "switching back to Tiếng Việt restores the text");

  // No sideways scrolling on the S3 screens
  for (const url of ["/ielts/vocab", "/ielts/vocab?tab=decks", "/ielts/vocab?tab=colloc", "/ielts/vocab?tab=phrasal", "/ielts/vocab?tab=ideas", "/ielts/vocab?tab=mine", "/ielts/grammar", "/ielts/grammar/to-be", "/ielts/grammar/to-be/1", "/ielts/grammar/mistakes", "/ielts/grammar/check", "/ielts/dictation"]) {
    await page.goto(`${base}${url}`);
    await page.waitForLoadState("networkidle");
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    ok(!wide, `no sideways scroll on ${url}`);
  }

  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`S3 e2e ALL OK ${checks}`);
} catch (e) {
  if (page) await page.screenshot({ path: "/tmp/e2e-s3-fail.png", fullPage: true }).catch(() => {});
  console.error(`at ${page?.url()}`);
  throw e;
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
