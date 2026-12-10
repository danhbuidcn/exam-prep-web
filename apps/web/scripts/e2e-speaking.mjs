import { admin, base, checkCount, createLearner, login, noOverflowHere, ok, openBrowser, visible as kitVisible } from "./e2e-kit.mjs";

const visible = (locator, timeout = 30000) => kitVisible(locator, timeout);
const waitGraded = async (page, what) =>
  ok(await visible(page.getByText(/Phản hồi chi tiết/), 75000), `${what}: result was not graded in time`);

const learner = await createLearner("e2e-speaking", { display_name: "Lan" });
await admin
  .from("user_settings")
  .update({ theme: process.env.DARK ? "dark" : "light" })
  .eq("user_id", learner.userId);

async function answerAll(page, shot, withShots) {
  for (let i = 0; i < 12; i += 1) {
    if (/\/ielts\/feedback\/speaking\//.test(page.url())) break;
    const start = page.getByRole("button", { name: /Bắt đầu ghi|Bắt đầu nói/ });
    if (!(await visible(start, 15000))) break;
    if (withShots && i === 0) {
      await shot("speaking-take-ready");
      await noOverflowHere(page, "speaking take");
    }
    const counter = await page
      .getByRole("navigation")
      .getByText(/^Câu \d+/)
      .first()
      .innerText()
      .catch(() => "");
    await start.first().click();
    await page.getByRole("button", { name: "Dừng" }).first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(2200);
    if (withShots && i === 0) await shot("speaking-recording");
    await page.getByRole("button", { name: "Dừng" }).first().click();
    const moved = await page
      .waitForFunction(
        (before) =>
          location.pathname.includes("/feedback/speaking/") ||
          ![...document.querySelectorAll("nav span")].some((x) => x.textContent === before),
        counter,
        { timeout: 30000 },
      )
      .then(
        () => true,
        () => false,
      );
    ok(moved, `answer ${i + 1} was uploaded and the next question opened`);
  }
}

const { browser, page, errors, shot } = await openBrowser(
  { args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] },
  { permissions: ["microphone"] },
);
try {
  await login(page, learner.email);
  await page.goto(`${base}/ielts/mock-tests?skill=speaking`, { waitUntil: "networkidle" });
  await shot("speaking-list");
  await noOverflowHere(page, "speaking list");
  await page
    .getByText(/Speaking Test \d/)
    .first()
    .click();
  ok(await visible(page.getByText("Đề đầy đủ — 3 part")), "speaking scope dialog opens");
  await shot("speaking-scope");
  await page.getByRole("checkbox", { name: /Part 2/ }).uncheck();
  await page.getByRole("checkbox", { name: /Part 3/ }).uncheck();
  await page.getByRole("button", { name: /Luyện 1 part|Luyện 1 phần/ }).click();
  await page.waitForURL(/\/ielts\/speaking\/[^/]+\?parts=1/, { timeout: 30000 });
  if (await visible(page.getByRole("button", { name: "Cho phép micro" }), 8000)) {
    await shot("speaking-mic-ask");
    await page.getByRole("button", { name: "Cho phép micro" }).click();
  }
  await answerAll(page, shot, true);

  await page.waitForURL(/\/ielts\/feedback\/speaking\/[^/]+/, { timeout: 90000 });
  await waitGraded(page, "speaking");
  ok(await visible(page.getByText("Fluency & Coherence")), "speaking result lists the criteria");
  ok(await visible(page.getByText("Pronunciation")), "speaking result has pronunciation");
  await shot("speaking-result");
  await noOverflowHere(page, "speaking result");
  ok(await visible(page.getByText(/từ\/phút/)), "speaking result shows speed in words per minute");

  await page.goto(`${base}/ielts/impromptu`, { waitUntil: "networkidle" });
  ok(await visible(page.getByRole("button", { name: "Quay" })), "impromptu has a spin button");
  await shot("impromptu");
  await noOverflowHere(page, "impromptu");
  await page.getByRole("button", { name: "Quay" }).first().click();
  ok(await visible(page.getByText(/Part \d/), 15000), "spin lands on a topic");
  await shot("impromptu-spun");
  await page
    .getByRole("button", { name: /Bắt đầu|Nói ngay/ })
    .last()
    .click();
  await page.waitForURL(/\/ielts\/impromptu\/run\/[^/]+/, { timeout: 30000 });
  if (await visible(page.getByRole("button", { name: "Cho phép micro" }), 5000))
    await page.getByRole("button", { name: "Cho phép micro" }).click();
  await answerAll(page, shot, false);
  await page.waitForURL(/\/ielts\/feedback\/speaking\/[^/]+/, { timeout: 90000 });
  await waitGraded(page, "impromptu");
  await shot("impromptu-result");
  await page.goto(`${base}/ielts/impromptu/history`, { waitUntil: "networkidle" });
  await shot("impromptu-history");
  await noOverflowHere(page, "impromptu history");

  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`speaking e2e ALL OK ${checkCount()}`);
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
