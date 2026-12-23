// E2E for topics v4: walk one topic (3 lessons), check progress rows and "continue today". Usage:
// BASE_URL=http://localhost:3002 VW=390 [DARK=1] node scripts/e2e-topics.mjs --shots <dir>
import { admin, base, createLearner, login, noOverflowHere, ok, openBrowser, pause, shotsDir } from "./e2e-kit.mjs";

const learner = await createLearner("topics");
const { browser, page, errors, shot } = await openBrowser();
try {
  await login(page, learner.email);
  await page.goto(`${base}/ielts/topics`);
  await page.waitForSelector('a[href^="/ielts/topics/"]');
  await noOverflowHere(page, "list");
  await shot("1-list");
  const href = await page.locator('a[href^="/ielts/topics/"]').first().getAttribute("href");
  const topicId = href.split("/").pop();
  await page.goto(`${base}${href}`);
  await page.waitForSelector('a[href*="/ielts/topics/' + topicId + '/1"]');
  await noOverflowHere(page, "topic");
  await shot("2-topic");

  for (const n of [1, 2, 3]) {
    await page.goto(`${base}/ielts/topics/${topicId}/${n}`);
    await page.waitForSelector('[role="tab"]');
    await noOverflowHere(page, `lesson ${n} learn`);
    await shot(`3-lesson${n}-learn`);
    await page.locator('[role="tab"]').nth(1).click();
    await shot(`3-lesson${n}-practice`);
    await page.locator('[role="tab"]').nth(2).click();
    await shot(`3-lesson${n}-quiz`);
    for (let q = 0; q < 6; q++) {
      await page.locator("ul li button").first().click();
      if (q === 0) await shot(`3-lesson${n}-answered`);
      await page.locator("section button").last().click();
    }
    await page.waitForSelector("text=/\\d+\\s*\\/\\s*6/", { timeout: 5000 }).catch(() => {});
    await noOverflowHere(page, `lesson ${n} result`);
    await shot(`3-lesson${n}-result`);
    await pause(800);
    const { data } = await admin.from("topic_lesson_progress").select("*").eq("user_id", learner.userId);
    ok(data.length === n, `after lesson ${n}: ${data.length} progress rows`);
    if (n === 1) {
      await page.goto(`${base}/ielts/topics`);
      await page.waitForSelector('a[href^="/ielts/topics/"]');
      const text = await page.locator("body").innerText();
      ok(/Tiếp tục hôm nay|Continue today/i.test(text), "continue-today card shown");
      ok(text.includes("2"), "list mentions lesson 2");
      await shot("4-list-after-lesson1");
    }
  }
  await page.goto(`${base}/ielts/topics/${topicId}`);
  await page.waitForSelector('a[href*="/ielts/topics/' + topicId + '/3"]');
  await shot("5-topic-done");
  ok(errors.length === 0, `no page errors ${errors.join("|")}`);
} finally {
  await browser.close();
  await learner.remove();
}
console.log("OK topics e2e");
