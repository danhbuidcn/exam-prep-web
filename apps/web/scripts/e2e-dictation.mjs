import { base, checkCount, createLearner, login, noSideScroll, ok, openBrowser, seed, visible } from "./e2e-kit.mjs";

const learner = await createLearner("e2e-dictation");
const { browser, page, errors, shot } = await openBrowser();
try {
  await login(page, learner.email);
  const lesson = seed("dictation/a1-01-at-the-market.json");
  const wordsOf = (text) =>
    text
      .split(/\s+/)
      .map((w) => w.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, ""))
      .filter(Boolean);
  await page.goto(`${base}/ielts/dictation`);
  const startLinks = page.locator('a[aria-label^="Bắt đầu · "]');
  await startLinks.first().waitFor();
  ok(await visible(page.getByText("30 kết quả")), "30 dictation lessons");
  await shot("dictation-list");
  await page.locator(`a[aria-label="Bắt đầu · ${lesson.title_vi}"]`).click();
  await page.waitForURL(/\/ielts\/dictation\/[0-9a-f-]{36}\?mode=full/);
  await page.getByText(`Câu 1/${lesson.sentences.length}`).first().waitFor();
  const html = await page.content();
  ok(!lesson.sentences.some((s) => html.includes(s.text) || html.includes(s.vi)), "no sentence text in the page before checking");
  await page.getByRole("button", { name: "Phát", exact: true }).click();
  ok(await visible(page.getByRole("button", { name: "Dừng", exact: true }), 5000), "sentence audio starts");
  ok(await visible(page.getByRole("button", { name: "Phát", exact: true }), 15000), "sentence audio ends");
  ok(!(await page.getByText("Không phát được âm thanh").isVisible()), "no audio error");
  for (const [i, sentence] of lesson.sentences.entries()) {
    await page
      .getByText(`Câu ${i + 1}/${lesson.sentences.length}`)
      .first()
      .waitFor();
    const words = wordsOf(sentence.text);
    const boxes = page.getByLabel(/^Từ \d+$/);
    ok((await boxes.count()) === words.length, `sentence ${i + 1}: one box per word (${await boxes.count()} vs ${words.length})`);
    if (i === 1) {
      await boxes.nth(1).click();
      await page.getByRole("button", { name: "Gợi ý", exact: true }).click();
      ok(await visible(page.locator(`input[aria-label="Từ 2"][value="${words[1].charAt(0)}"]`)), "hint fills the first letter");
    }
    for (const [k, word] of words.entries()) await boxes.nth(k).fill(i === 0 && k === 0 ? "xx" : word === "6" ? "six" : word);
    if (i === 0) await shot("dictation-run");
    await page.getByRole("button", { name: "Chấm · Enter" }).click();
    ok(
      await visible(page.getByText(new RegExp(`Đúng ${i === 0 ? words.length - 1 : words.length}/${words.length} từ`))),
      `sentence ${i + 1} graded`,
    );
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

  const firstLessonUrl = page.url();
  await page.getByText("Bài tiếp", { exact: true }).click();
  await page.waitForURL((u) => u.toString() !== firstLessonUrl && /\/ielts\/dictation\/[0-9a-f-]{36}\?mode=full/.test(u.toString()));
  await page.goto(page.url().replace("mode=full", "mode=blanks"));
  const second = seed("dictation/a1-02-my-family.json");
  ok(await visible(page.getByLabel(/^Từ \d+$/)), "blanks mode shows boxes");
  ok((await page.getByLabel(/^Từ \d+$/).count()) === second.sentences[0].blanks.length, "blanks mode: one box per key word");
  await shot("dictation-blanks");

  for (const url of ["/ielts/dictation"]) await noSideScroll(page, url);

  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`dictation e2e ALL OK ${checkCount()}`);
} catch (e) {
  console.error(`at ${page.url()}`);
  if (process.env.E2E_DUMP)
    console.error(
      (
        await page
          .locator("body")
          .innerText()
          .catch(() => "")
      ).slice(0, 1500),
    );
  throw e;
} finally {
  await browser.close();
  await learner.remove();
}
