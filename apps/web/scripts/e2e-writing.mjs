import { admin, base, checkCount, createLearner, login, noOverflowHere, ok, openBrowser, visible as kitVisible } from "./e2e-kit.mjs";

const visible = (locator, timeout = 30000) => kitVisible(locator, timeout);
const waitGraded = async (page, what) =>
  ok(await visible(page.getByText(/Phản hồi chi tiết/), 75000), `${what}: result was not graded in time`);

const learner = await createLearner("e2e-writing", { display_name: "Lan" });
await admin
  .from("user_settings")
  .update({ theme: process.env.DARK ? "dark" : "light" })
  .eq("user_id", learner.userId);
const ESSAY = [
  "Nowadays, many people believe that the government should pay for university education.",
  "I partly agree with this view, because free education help poor students but it also have some problems.",
  "Firstly, a lot of talented students from low-income families can not afford the tuition fees.",
  "If university is free, they will have chance to study and get good job in the future.",
  "However, the government have to spend a huge amount of money for this.",
  "As a result, there might be less money for hospitals and roads, which is also important.",
  "In my opinion, students should pay a small part of the fee, so they will study more seriously.",
  "Moreover, the students who study for free may feel more responsible to the society and work harder after they graduate.",
  "In conclusion, free university is good idea but it must have a limit.",
].join(" ");

const { browser, page, errors, shot } = await openBrowser(
  { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] },
  { permissions: ["microphone"] },
);
try {
  await login(page, learner.email);
  await page.goto(`${base}/ielts/mock-tests?skill=writing`, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Writing Test 2")), "writing list shows tests");
  await shot("writing-list");
  await noOverflowHere(page, "writing list");
  await page.getByRole("radio", { name: "Theo dạng" }).first().click();
  ok(await visible(page.getByText(/Quy trình|Bản đồ|Biểu đồ đường/)), "by-type tab shows task 1 types");
  await shot("writing-by-type");
  await page.getByRole("radio", { name: "Theo chủ đề" }).first().click();

  await page.getByText("Writing Test 2").first().click();
  ok(await visible(page.getByText("Đề đầy đủ — 2 task")), "scope dialog opens with the full-test hint");
  await shot("writing-scope");
  await page.getByLabel(/Task 1/).uncheck();
  ok(await visible(page.getByText(/Luyện 1 phần\. Lưu dưới dạng bài luyện/)), "single task hint says practice");
  await page.getByLabel(/Task 2/).uncheck();
  ok(await visible(page.getByText("Chọn ít nhất 1 task")), "no task selected is refused");
  await page.getByLabel(/Task 2/).check();
  await page.getByRole("button", { name: "Luyện 1 phần" }).click();

  await page.waitForURL(/\/ielts\/writing\/[^/]+\?task=2/, { timeout: 30000 });
  const essay = page.getByRole("textbox").first();
  await essay.waitFor({ timeout: 30000 });
  await shot("writing-take-empty");
  await essay.fill("Too short essay.");
  await page.getByRole("button", { name: "Nộp bài" }).click();
  ok(await visible(page.getByText(/Dưới số từ tối thiểu|tối thiểu/)), "short essay warns about the minimum");
  ok(page.url().includes("/ielts/writing/"), "short essay stays on the take screen");
  await essay.fill(ESSAY);
  ok(await visible(page.getByText(/\d+ \/ 250 từ/)), "word counter is shown");
  await page.waitForTimeout(4500);
  ok(await visible(page.getByText(/Đã tự lưu/), 15000), "draft autosaves");
  await shot("writing-take-filled");
  await noOverflowHere(page, "writing take");
  if (process.env.DEBUG_S4)
    console.log("local", await page.evaluate(() => Object.entries(localStorage).map(([k, v]) => `${k}=${v.slice(0, 60)}`)));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("textbox").first().waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
  const restored = await page.getByRole("textbox").first().inputValue();
  ok(restored.startsWith("Nowadays"), `draft is restored after reload (got "${restored.slice(0, 40)}")`);
  await page.getByRole("button", { name: "Nộp bài" }).click();

  await page.waitForURL(/\/ielts\/feedback\/writing\/[^/]+/, { timeout: 60000 });
  const writingResultUrl = page.url();
  await waitGraded(page, "writing");
  ok(await visible(page.getByText("Task Achievement")), "writing result lists the 4 criteria");
  ok(await visible(page.getByText("Grammar Range & Accuracy")), "writing result has the grammar criterion");
  ok(await visible(page.getByText(/Band/)), "writing result shows a band");
  await shot("writing-result");
  await noOverflowHere(page, "writing result");
  ok(!(await page.getByText(/tính vào band/).count()), "practice result does not claim a test band");
  await page
    .getByRole("tab", { name: /Grammar/ })
    .first()
    .click()
    .catch(() => {});
  await page
    .getByRole("radio", { name: /Nhận xét/ })
    .first()
    .click()
    .catch(() => {});
  ok(await visible(page.getByText(/Lỗi \(\d+\)/)), "detail lists the issues of the criterion");
  await shot("writing-result-detail");
  await page
    .getByRole("radio", { name: /Bài mẫu band 9/ })
    .first()
    .click()
    .catch(() => {});

  await page.getByText("Nâng cấp cách diễn đạt").first().scrollIntoViewIfNeeded();
  ok(await visible(page.getByText("Nâng cấp cách diễn đạt")), "rewrite section is on the result page");
  await shot("writing-rewrite");
  const rewriteBox = page.getByRole("textbox", { name: /Viết lại câu/ }).first();
  if (await visible(rewriteBox, 10000)) {
    await page.getByRole("button", { name: "Xem đáp án" }).first().click();
    ok(await visible(page.getByText("Đã xem đáp án — thẻ này không còn XP.")), "show answer marks the card without XP");
    await shot("writing-rewrite-answer");
  }

  await page.goto(`${base}/ielts/feedback`, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Writing Test 2")), "feedback list shows the graded writing");
  await shot("feedback-list");
  await noOverflowHere(page, "feedback list");
  await page.getByTestId("filter-skill").getByRole("button", { name: /^Viết/ }).click();
  await page.waitForURL(/skill=writing/, { timeout: 30000 });
  ok(await visible(page.getByText("Writing Test 2")), "writing filter keeps the graded writing");
  await page.goto(`${base}/ielts/error-log?tab=ws`, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Subject–verb agreement")), "error log counts repeated writing mistakes");
  await page.goto(`${base}/ielts/error-log?tab=ws&q=zzzz`, { waitUntil: "networkidle" });
  ok((await page.getByTestId("list-row").count()) === 0, "error log Writing/Speaking tab: a search with no match hides the cards");
  await page.goto(`${base}/ielts/error-log?tab=ws&q=subject`, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Subject–verb agreement")), "error log Writing/Speaking tab: search finds the mistake type");
  await page.goto(`${base}/ielts/error-log?tab=ws`, { waitUntil: "networkidle" });
  await shot("error-log");
  await noOverflowHere(page, "error log");

  await page.goto(writingResultUrl, { waitUntil: "networkidle" });
  ok(await visible(page.getByText("Task Achievement")), "old result opens again");
  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`writing e2e ALL OK ${checkCount()}`);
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
