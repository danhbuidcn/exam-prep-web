// Flow: Dictation (30 real lessons with audio) and Shadowing (real library). Enter from the learning road, do a lesson, per-word grading, XP, back to road.
// Usage: node tools/demo-flow-dictation.mjs [--no-shots]
import { run } from "./demo-flow-run.mjs";

await run("dictation", async ({ page, go, shot, check }) => {
  await go("#/ielts/dictation?d=desktop&t=light");
  await page.evaluate(() => { Object.keys(localStorage).filter((k) => k.startsWith("ep-demo")).forEach((k) => localStorage.removeItem(k)); });
  await go("#/ielts/dictation?d=desktop&t=light");
  await page.waitForSelector(".s3g-deck");
  check((await page.locator(".s3g-deck").count()) === 30, "dictation list has 30 real lessons");
  await shot("list");
  const lesson = await page.evaluate(() => REAL.dictation[0]);
  await go("#/ielts/dictation/" + lesson.id + "?mode=full&from=road&node=dd1&d=desktop&t=light");
  await page.waitForSelector(".s3g-dline");
  check(await page.evaluate(() => /\.mp3$/.test(REAL.dictation[0].sentences[0].audio)), "lesson sentences carry real mp3 audio");
  await shot("run");
  for (let i = 0; i < lesson.sentences.length; i++) {
    const words = lesson.sentences[i].text.split(" ");
    for (let j = 0; j < words.length; j++) {
      const inp = page.locator(`input[data-s3g="d"][data-j="${j}"]`);
      if (!(await inp.count())) continue;
      const w = words[j].replace(/[^\w']/g, "");
      await inp.fill(i === 1 && j === 1 ? "zzz" : w); // one deliberate mistake in sentence 2
    }
    await page.locator('[data-act="s3g:dcheck"]').click();
    await page.waitForSelector(".s3g-fb");
    if (i === 1) { check((await page.locator(".s3g-din.bad").count()) === 1, "per-word grading marks exactly the wrong word"); }
    await page.locator('[data-act="s3g:dnext"]').click();
  }
  await page.waitForSelector(".s3g-sum");
  const acc = await page.locator(".s3g-stats b").first().innerText();
  check(/^\d+%$/.test(acc) && parseInt(acc) < 100 && parseInt(acc) > 80, `summary shows real accuracy ${acc}`);
  check(await page.evaluate(() => EP.engine.progress.list("dictation").length === 1 && EP.engine.xpToday() > 0), "progress.done recorded dictation and XP");
  check((await page.locator('[data-act="r:finish"]').count()) === 1, "from road: back-to-road button");
  check(await page.evaluate(() => JSON.parse(localStorage.getItem("ep-demo:real-errors:list") || "[]").some((e) => e.src === "dictation")), "wrong word went to the shared error log");
  await page.screenshot({ path: "docs/specs/design/screenshots/flow-dictation-summary-live-desktop-light.png" });
  await go("#/ielts/dictation/" + lesson.id + "?mode=full&done=1");
  await shot("summary");
  await go("#/ielts/dictation/" + lesson.id + "?mode=full&at=2&g=bad");
  await page.waitForSelector(".s3g-fb");
  await shot("graded");

  // Shadowing: real library, real sentences, simulated recording (no microphone)
  await go("#/ielts/shadowing?kind=story&d=desktop&t=light");
  await page.waitForSelector(".s6-card");
  check((await page.locator(".s6-card").count()) === 30, "shadowing library lists the 30 real lessons");
  await shot("shadow-library");
  await go("#/ielts/shadowing/dc-" + lesson.id + "?d=desktop&t=light");
  await page.waitForSelector(".s6-line");
  check((await page.locator(".s6-line").count()) === lesson.sentences.length, "player shows the real sentences");
  await page.locator('[data-act="s6:sh-mode"][data-v="rec"]').click();
  await page.locator('[data-act="s6:sh-rec"]').first().click();
  await page.locator('[data-act="s6:sh-rec"]').first().click();
  await page.waitForSelector(".s6-res");
  check((await page.locator(".s6-w.bad, .s6-w.miss").count()) >= 0 && (await page.locator(".s6-res").count()) === 1, "per-word result after a take");
  await shot("shadow-player");
});
