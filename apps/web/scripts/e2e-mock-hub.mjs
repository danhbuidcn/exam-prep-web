import { admin, base, checkCount, createLearner, login, noSideScroll, ok, openBrowser, phone, visible } from "./e2e-kit.mjs";

const learner = await createLearner("e2e-hub");
const { data: test } = await admin.from("tests").select("id,version").eq("skill", "reading").limit(1).single();
const now = Date.now();
await admin.from("attempts").insert({
  user_id: learner.userId,
  program: "ielts",
  test_ref: test.id,
  content_version: test.version,
  mode: "practice",
  skill: "reading",
  status: "submitted",
  answers: {},
  started_at: new Date(now - 760000).toISOString(),
  submitted_at: new Date(now).toISOString(),
  elapsed_seconds: 760,
  raw_score: 0,
  max_score: 40,
  band: 2.5,
});
const { browser, page, errors, shot } = await openBrowser();
try {
  await login(page, learner.email);
  await page.goto(`${base}/ielts/mock-tests`);
  for (const name of ["Chế độ thi", "Tất cả", "Theo chủ đề", "Theo dạng đề", "Lịch sử"]) {
    ok(await visible(page.getByRole("link", { name }).first()), `tab ${name}`);
  }
  ok(await visible(page.getByText("Đề ngẫu nhiên")), "random card");
  ok(await visible(page.getByText(/Bộ mẫu A · 2/)), "series chip with count");
  ok(await visible(page.getByRole("link", { name: "Viết", exact: true })), "Writing tab is shown");

  await page.goto(`${base}/ielts/mock-tests?tab=topic`);
  ok(await visible(page.getByText("Luyện theo chủ đề")), "topic title");
  ok(await visible(page.getByText("Sức khoẻ")), "topic card");
  await shot("topic");
  await page
    .locator("div", { hasText: /^Sức khoẻ/ })
    .getByRole("link", { name: "Đọc" })
    .first()
    .click();
  await page.waitForURL(/parts=\d&feedback=end/);
  ok(await visible(page.getByRole("button", { name: /^Passage \d( Câu|$)/ })), "topic link opens one passage");
  await page.getByRole("button", { name: "Danh sách" }).click();
  await page.getByRole("button", { name: "Thoát và lưu" }).click();
  await page.waitForURL(/mock-tests/);

  await page.goto(`${base}/ielts/mock-tests?tab=type`);
  ok(await visible(page.getByText("True/False/Not Given")), "type card");
  ok(await visible(page.getByText("Note/Form completion")), "listening type card");
  await shot("type");

  await page.goto(`${base}/ielts/error-log`);
  ok(await visible(page.getByText("Điểm mất ở đâu")), "error log summary");
  ok(await visible(page.getByText("Hết giờ").first()), "blank answers are 'Hết giờ'");
  await shot("errors");
  await page.getByRole("button", { name: "Đổi" }).first().click();
  await page.getByRole("listbox").getByRole("option", { name: "Dính bẫy" }).click();
  ok(await visible(page.getByText(/Dính bẫy$/).first()), "reason changed by the learner");
  await page.goto(`${base}/ielts/error-log?tab=map`);
  ok(await visible(page.getByText("↔").first()), "paraphrase map lists pairs");
  await page.goto(`${base}/ielts/error-log?tab=ws`);
  ok(await visible(page.getByText("Chưa có lỗi Viết/Nói nào được ghi")), "writing and speaking errors start empty");

  await page.goto(`${base}/ielts/tools`);
  await page.getByLabel("Số câu đúng (0–40)").first().fill("30");
  ok(await visible(page.getByText("30/40 → Band 7.0")), "listening 30/40 → 7.0");
  await page.getByLabel("Số câu đúng (0–40)").nth(1).fill("30");
  ok(await visible(page.getByText("30/40 → Academic 7.0")), "reading academic 30/40 → 7.0");
  await page.getByRole("button", { name: "General" }).click();
  ok(await visible(page.getByText("30/40 → General 6.0")), "reading general 30/40 → 6.0");
  await page.getByLabel("Số câu đúng (0–40)").first().fill("41");
  ok(await visible(page.getByText("Nhập số từ 0 đến 40")), "out of range message");
  const bands = page.locator('input[placeholder="1.0–9.0"]');
  for (const [i, v] of ["6.5", "6.5", "5.5", "6.5"].entries()) await bands.nth(i).fill(v);
  ok(await visible(page.getByText("Trung bình 6.25 → Band 6.5")), "overall 6.25 → 6.5");
  await shot("tools");

  await page.goto(`${base}/ielts/exam`);
  ok(await visible(page.getByText("Chọn bộ đề")), "exam select");
  ok((await page.getByText("Sắp có").count()) === 0, "no locked combos");
  await shot("exam-select");
  await page.getByRole("button", { name: "Bắt đầu thi" }).first().click();
  await page.waitForURL(/\/ielts\/exam\/run\/[0-9a-f-]{36}$/);
  ok(phone || (await visible(page.getByText("CHẾ ĐỘ THI").first())), "exam header badge");
  ok((await page.getByRole("button", { name: "Tô sáng" }).count()) === 0, "no highlight tool in exam mode");
  await shot("exam-run");
  await page.getByRole("button", { name: "Nộp phần thi" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Vẫn nộp" }).click();
  ok(await visible(page.getByText(/Xong Nghe, tiếp Đọc 60 phút/)), "wait screen between parts");
  await shot("exam-wait");
  await page.getByRole("button", { name: "Bắt đầu Đọc" }).click();
  await page.getByRole("button", { name: "Nộp phần thi" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Vẫn nộp" }).click();
  await page.waitForURL(/\/review$/, { timeout: 20000 });
  ok(await visible(page.getByText("Band tổng chỉ có khi làm đủ 4 phần")), "no overall band with 2 skills");
  await shot("exam-review");
  for (const url of [
    "/ielts/mock-tests",
    "/ielts/mock-tests?tab=topic",
    "/ielts/mock-tests?tab=type",
    "/ielts/mock-tests?tab=history",
    "/ielts/exam",
    "/ielts/error-log",
    "/ielts/tools",
  ])
    await noSideScroll(page, url);

  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`mock hub e2e ALL OK ${checkCount()}`);
} finally {
  await browser.close();
  await learner.remove();
}
