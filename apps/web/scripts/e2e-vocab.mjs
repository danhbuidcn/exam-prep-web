import { base, checkCount, createLearner, login, noSideScroll, ok, openBrowser, visible } from "./e2e-kit.mjs";

const learner = await createLearner("e2e-vocab");
const { browser, page, errors, shot } = await openBrowser();
try {
  await login(page, learner.email);
  await page.goto(`${base}/ielts/vocab?tab=lib`);
  ok(await visible(page.getByRole("button", { name: "Lưu abandon", exact: true })), "library lists words");
  await shot("vocab-library");
  await page.getByPlaceholder("Tìm từ").fill("zzzzqq");
  ok(await visible(page.getByText("Không có kết quả cho “zzzzqq”")), "search with no match");
  await page.getByRole("button", { name: "Xoá bộ lọc" }).first().click();
  for (const word of ["abandon", "ability", "able"]) {
    await page.getByRole("button", { name: `Lưu ${word}`, exact: true }).click();
    ok(await visible(page.getByRole("button", { name: `Bỏ lưu ${word}`, exact: true })), `saved ${word}`);
  }

  await page.goto(`${base}/ielts/vocab?tab=decks`);
  ok(await visible(page.getByText("Học 10").first()), "decks are listed");
  await shot("vocab-decks");
  await page.goto(`${base}/ielts/vocab?tab=colloc`);
  ok(await visible(page.getByText("academic performance").first()), "collocations are listed");
  await page.goto(`${base}/ielts/vocab?tab=phrasal`);
  ok(await visible(page.getByText("Dùng được trong Task 2").first()), "phrasal verbs with usage tag");
  await page.goto(`${base}/ielts/vocab?tab=ideas`);
  ok(await visible(page.getByText("Ủng hộ").first()), "ideas grouped for / against");
  await shot("vocab-ideas");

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

  await page.goto(`${base}/ielts/vocab`);
  await page.getByRole("button", { name: "Cài đặt ôn tập" }).first().click();
  const settingsDialog = page.getByRole("dialog");
  await settingsDialog.getByRole("checkbox").first().waitFor();
  for (const box of await settingsDialog.getByRole("checkbox").all())
    if ((await box.isEnabled()) && (await box.isChecked())) await box.click();
  ok(await visible(settingsDialog.getByText("Bật ít nhất 1 loại bài tập")), "turning off every exercise shows an error");
  await shot("vocab-settings-error");
  await settingsDialog.getByRole("checkbox").first().click();
  ok(!(await settingsDialog.getByText("Bật ít nhất 1 loại bài tập").count()), "error clears once one exercise is on");
  await page.keyboard.press("Escape");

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

  await page.goto(`${base}/ielts/vocab?tab=mine`);
  const row = page.locator("li", { hasText: "qwertish" }).first();
  await row.getByRole("button", { name: "Sửa", exact: true }).click();
  const editDialog = page.getByRole("dialog");
  ok(await visible(editDialog.getByText("Sửa nghĩa")), "edit dialog opens");
  await editDialog.getByLabel("Nghĩa tiếng Việt").fill("nghĩa đã sửa");
  await editDialog.getByRole("button", { name: "Lưu", exact: true }).click();
  ok(await visible(page.getByText("Đã lưu nghĩa")), "meaning saved");
  ok(await visible(page.locator("li", { hasText: "nghĩa đã sửa" })), "new meaning shows in the list");
  await page.locator("li", { hasText: "qwertish" }).first().getByRole("button", { name: "Xoá", exact: true }).click();
  const confirm = page.getByRole("dialog");
  ok(await visible(confirm.getByText("Xoá từ?")), "delete asks for confirmation");
  await shot("vocab-delete-confirm");
  await confirm.getByRole("button", { name: "Xoá", exact: true }).click();
  ok(await visible(page.getByText("Đã xoá qwertish")), "word deleted");
  ok(await visible(page.getByText("Từ của tôi · 4"), 3000), "my words count drops to 4 right after the delete");
  await page.reload();
  ok(await visible(page.getByText("Từ của tôi · 4")), "my words shows 4 after a reload");

  for (const url of [
    "/ielts/vocab",
    "/ielts/vocab?tab=decks",
    "/ielts/vocab?tab=colloc",
    "/ielts/vocab?tab=phrasal",
    "/ielts/vocab?tab=ideas",
    "/ielts/vocab?tab=mine",
  ])
    await noSideScroll(page, url);

  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`vocab e2e ALL OK ${checkCount()}`);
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
