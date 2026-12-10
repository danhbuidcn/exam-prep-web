import { base, checkCount, createLearner, login, ok, openBrowser, seed, viewportWidth, visible, waitCount } from "./e2e-kit.mjs";

const partButton = (page, label) => page.getByRole("button", { name: new RegExp(`^${label}( Câu|$)`) });

const learner = await createLearner("e2e-mock");
const { browser, page, errors, shot } = await openBrowser();
try {
  await login(page, learner.email);
  await page.goto(`${base}/ielts/mock-tests?skill=reading&module=general`);
  ok(await visible(page.getByText("Reading General mẫu A · Test 3")), "general reading test is listed");
  ok(await waitCount(page.getByText("Reading Academic mẫu A · Test 1"), 0), "academic test hidden in the general tab");
  await shot("list-reading-general");
  await page.goto(`${base}/ielts/mock-tests?skill=reading&module=academic`);
  ok(await waitCount(page.getByRole("button", { name: /^Reading Academic mẫu A/ }), 2), "two academic tests");
  await page.goto(`${base}/ielts/mock-tests?tab=history`);
  ok(await visible(page.getByText("Chưa có bài nào")), "history empty at first");

  await page.goto(`${base}/ielts/mock-tests?skill=reading&module=general`);
  await page.getByRole("button", { name: "Reading General mẫu A · Test 3" }).click();
  ok(await visible(page.getByText("Cả đề")), "scope dialog shows the full test option");
  await shot("scope-dialog");
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await page.waitForURL(/\/ielts\/reading\/[0-9a-f-]{36}$/);
  await partButton(page, "Passage 1").waitFor();

  if (viewportWidth >= 768) {
    if (viewportWidth < 1024) await page.getByRole("tab", { name: "Bài đọc" }).click();
    await page.getByRole("button", { name: "Tô sáng" }).click();
    await page.evaluate(() => {
      const el = document.querySelector("[data-hl]");
      const range = document.createRange();
      range.setStart(el.firstChild, 0);
      range.setEnd(el.firstChild, 7);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      el.closest("article").dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
    });
    ok(await waitCount(page.locator("article mark"), 1), "selecting text highlights it");
    await page.locator("article mark").click();
    ok(await waitCount(page.locator("article mark"), 0), "clicking a highlight removes it");
    await page.getByRole("button", { name: "Ghi chú" }).click();
    await page.getByRole("dialog").getByRole("textbox").fill("my note");
    await page.getByRole("dialog").getByRole("button", { name: "Đóng" }).first().click();
    await page.getByRole("button", { name: "Ghi chú" }).click();
    ok((await page.getByRole("dialog").getByRole("textbox").inputValue()) === "my note", "notes are kept");
    await page.getByRole("dialog").getByRole("button", { name: "Đóng" }).first().click();
    await page.getByRole("button", { name: "Xem tất cả" }).click();
    ok(await visible(page.getByRole("dialog").getByText("Passage 2 · Câu 15–27")), "see-all lists every part");
    await page.keyboard.press("Escape");
    if (viewportWidth < 1024) await page.getByRole("tab", { name: "Câu hỏi" }).click();
  }

  const general = seed("ielts-tests/reading-3.json");
  const fillPart = async (section) => {
    for (const group of section.body ? [] : section.groups) {
      for (const q of group.questions) {
        const box = page.locator(`#q-${q.number}`);
        if (q.choices) {
          const keys = q.choices.map((c) => c.key);
          for (const answer of q.answers) await box.locator('[role="radio"],[role="checkbox"]').nth(keys.indexOf(answer)).click();
        } else if (group.options) {
          await box
            .locator('[role="radio"]')
            .nth(group.options.findIndex((o) => o.key === q.answers[0]))
            .click();
        } else {
          await box.locator('input[type="text"]').fill(q.answers[0]);
        }
      }
    }
  };
  for (let i = 0; i < general.body.sections.length; i++) {
    await partButton(page, `Passage ${i + 1}`).click();
    await page.waitForTimeout(150);
    if (i === 0) await shot("take-reading-passage1");
    await fillPart(general.body.sections[i]);
  }
  ok((await page.getByText("40/40").count()) > 0, "footer counts 40/40 answered");
  await shot("take-reading-filled");

  await page.reload();
  await partButton(page, "Passage 3").click();
  let restored = "";
  for (let i = 0; i < 25 && restored !== "dollars"; i++) {
    restored = await page.locator("#q-40").locator('input[type="text"]').inputValue();
    if (restored !== "dollars") await page.waitForTimeout(200);
  }
  ok(restored === "dollars", "answers survive a reload");

  await page.getByRole("button", { name: "Nộp bài" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Nộp bài" }).click();
  await page.waitForURL(/\/result\?attempt=/, { timeout: 20000 });
  await page.getByText("9.0").first().waitFor();
  ok(await visible(page.getByText("40/40").first()), "result shows 40/40");
  ok(await visible(page.getByText("+55 XP")), "result shows +55 XP");
  await shot("result-full");
  await page.getByRole("link", { name: "Sai" }).click();
  await page.waitForURL(/filter=wrong/);
  ok(await waitCount(page.locator("main ol > li"), 0), "no wrong answers listed");

  await page.goto(`${base}/ielts/mock-tests?tab=history`);
  ok(await visible(page.getByText("Band 9.0")), "history shows band 9.0");

  await page.goto(`${base}/ielts/mock-tests?skill=reading&module=general`);
  await page.getByRole("button", { name: "Reading General mẫu A · Test 3" }).click();
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await page.waitForURL(/\/ielts\/reading\/[0-9a-f-]{36}$/);
  await page.getByRole("button", { name: "Nộp bài" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Vẫn nộp" }).click();
  await page.waitForURL(/\/result\?attempt=/, { timeout: 20000 });
  ok(await visible(page.getByText("0/40").first()), "blank submit scores 0/40");
  ok(await visible(page.getByText("không tính band")), "pending band note");

  await page.goto(`${base}/ielts/mock-tests?skill=listening`);
  await page.getByRole("button", { name: "Listening mẫu A · Test 1" }).click();
  await page.getByRole("button", { name: "Part 1" }).click();
  await page.getByRole("radio", { name: "Kiểm tra khi làm" }).click();
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await page.waitForURL(/parts=1/);
  await page.locator("#q-1").locator('input[type="text"]').fill("Hargreaves");
  await page.locator("#q-1").getByRole("button", { name: "Kiểm tra" }).click();
  ok(await visible(page.locator("#q-1").getByText("Đáp án: Hargreaves")), "instant check shows the answer");
  await shot("take-listening-check");
  ok((await page.getByRole("button", { name: /^Part 2( Câu|$)/ }).count()) === 0, "drill shows only the chosen part");

  await page.getByRole("button", { name: "Danh sách" }).click();
  await page.getByRole("button", { name: "Thoát và lưu" }).click();
  await page.waitForURL(/mock-tests/);
  await page.goto(`${base}/ielts/mock-tests?skill=listening`);
  ok(
    await visible(page.getByRole("link", { name: "Listening mẫu A · Test 1" }).filter({ hasText: "Đang làm" })),
    "resume link after leaving",
  );
  await shot("list-with-resume");
  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`mock test e2e ALL OK ${checkCount()}`);
} finally {
  await browser.close();
  await learner.remove();
}
