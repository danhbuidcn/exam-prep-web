import { base, pause, checkCount, createLearner, login, noSideScroll, ok, openBrowser, seed, visible } from "./e2e-kit.mjs";

const learner = await createLearner("e2e-grammar");
const { browser, page, errors, shot } = await openBrowser();
try {
  await login(page, learner.email);
  await page.goto(`${base}/ielts/grammar`);
  ok(await visible(page.getByText("0/71 bài đã xong")), "grammar overview counts lessons");
  await shot("grammar-overview");
  await page
    .getByRole("link", { name: /^To be & There is\/are/ })
    .first()
    .click();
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
    await page
      .getByText(`${i + 1}/${total}`)
      .first()
      .waitFor()
      .catch(async (e) => {
        throw new Error(
          `question ${i + 1}/${total} never showed: ${(await page.locator("body").innerText()).replace(/\n+/g, " | ").slice(0, 300)}\n${e.message}`,
        );
      });
    const prompt = (await page.locator("p.font-medium").first().innerText()).trim();
    const exercise = exercises.find((e) => e.prompt === prompt);
    ok(Boolean(exercise), `question ${i + 1} matches the seed (${prompt})`);
    const wrongOnPurpose = i === 0;
    if (exercise.type === "recognition") {
      const right = "ABCD".indexOf(exercise.answers[0]);
      await page
        .getByRole("radio")
        .nth(wrongOnPurpose ? (right + 1) % 4 : right)
        .click();
      await page.getByRole("button", { name: /^Kiểm tra/ }).click();
    } else if (exercise.already_correct) {
      await page.getByRole("button", { name: "Câu đã đúng" }).click();
    } else {
      await page.getByLabel("Câu trả lời").fill(wrongOnPurpose ? "zzz" : exercise.answers[0]);
      await page.getByRole("button", { name: /^Kiểm tra/ }).click();
    }
    if (wrongOnPurpose) {
      ok(await visible(page.getByText(/^Chưa đúng\. Làm lại/)), "a first wrong answer offers a retry");
      await page.getByRole("button", { name: "Xem đáp án" }).click();
    }
    const status = page.getByRole("status");
    await status.first().waitFor();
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

  await page.goto(`${base}/ielts/grammar/mistakes`);
  ok(await visible(page.getByText("1 câu vẫn còn sai")), "mistakes page lists the wrong answer");
  await shot("grammar-mistakes");
  await page.getByRole("link", { name: /^Luyện các câu này/ }).click();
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

  await page.goto(`${base}/ielts/grammar/check`);
  await shot("grammar-check-intro");
  await page
    .getByRole("button", { name: "Bắt đầu" })
    .or(page.getByRole("link", { name: "Bắt đầu" }))
    .first()
    .click();
  await page.waitForURL(/\/grammar\/check\/run/);
  for (let i = 0; i < 80; i++) {
    if (await page.getByRole("heading", { name: /^Xong tầng/ }).count()) break;
    const dontKnow = page.getByRole("radio", { name: "Tôi không biết" });
    if ((await dontKnow.count()) && (await dontKnow.getAttribute("aria-checked")) !== "true") {
      await dontKnow.click();
      const counter = await page
        .getByText(/^\d+\/\d+$/)
        .first()
        .innerText()
        .catch(() => "");
      await page.getByRole("button", { name: "Tiếp", exact: true }).click();
      await page
        .waitForFunction((before) => {
          const el = [...document.querySelectorAll("*")].find(
            (e) => e.children.length === 0 && /^\d+\/\d+$/.test((e.textContent ?? "").trim()),
          );
          return document.querySelector("h1") || !el || before === "" || el.textContent.trim() !== before;
        }, counter)
        .catch(() => {});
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

  await page.goto(`${base}/ielts/grammar/to-be/1`);
  await page.getByRole("radio", { name: "Cả bài" }).click();
  const langGroup = () => page.getByRole("radiogroup", { name: "Ngôn ngữ giải thích" });
  await langGroup().waitFor();
  const body = () => page.locator("main section").first().innerText();
  await langGroup().getByRole("radio", { name: "Tiếng Việt" }).click();
  const viText = await body();
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes('"lang":"en"'));
  await langGroup().getByRole("radio", { name: "English" }).click();
  await page.waitForFunction((before) => document.querySelector("main section")?.textContent !== before, viText);
  const enText = await body();
  ok(enText !== viText, "switching to English changes the lesson text");
  await shot("grammar-lesson-en");
  await saved;
  await page.reload();
  ok(
    await visible(langGroup().locator('[role="radio"][aria-checked="true"]', { hasText: "English" }), 10000),
    "English is remembered after reload",
  );
  await page.getByRole("radio", { name: "Cả bài" }).click();
  let after = "";
  for (let i = 0; i < 25 && after !== enText; i++) {
    after = await body();
    if (after !== enText) await pause(200);
  }
  ok(after === enText, "lesson text stays English after reload");
  await langGroup().getByRole("radio", { name: "Tiếng Việt" }).click();
  ok((await body()) === viText, "switching back to Tiếng Việt restores the text");

  for (const url of ["/ielts/grammar", "/ielts/grammar/to-be", "/ielts/grammar/to-be/1", "/ielts/grammar/mistakes", "/ielts/grammar/check"])
    await noSideScroll(page, url);

  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`grammar e2e ALL OK ${checkCount()}`);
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
