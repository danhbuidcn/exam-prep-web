// Flow: practice hub with real data. A wrong word in Dictation lands in the error log ("Nhật ký lỗi"), practising it again marks it fixed (+XP);
// the Tools page grades a pasted essay with the same grader as the Writing screen; passing a pronunciation step records progress.
// Usage: node tools/demo-flow-practice.mjs [--no-shots]
import { run } from "./demo-flow-run.mjs";

await run("practice", async ({ page, go, shot, check }) => {
  await go("#/ielts/mistakes?d=desktop&t=light");
  await page.evaluate(() => { Object.keys(localStorage).filter((k) => k.startsWith("ep-demo")).forEach((k) => localStorage.removeItem(k)); });
  await go("#/ielts/mistakes?d=desktop&t=light");
  await page.waitForSelector(".s4-card");
  check(/Chưa có lỗi/.test(await page.locator("#frame").innerText()), "error log starts empty for a new learner");
  await shot("mistakes-empty");

  // 1) Dictation: sentence 1 with one wrong word → error logged
  await go("#/ielts/dictation?d=desktop&t=light");
  await page.waitForSelector(".s3g-deck");
  const lesson = await page.evaluate(() => REAL.dictation[0]);
  await go("#/ielts/dictation/" + lesson.id + "?mode=full&d=desktop&t=light");
  await page.waitForSelector(".s3g-dline");
  const words = lesson.sentences[0].text.split(" ");
  for (let j = 0; j < words.length; j++) await page.locator(`input[data-s3g="d"][data-j="${j}"]`).fill(j === 2 ? "zzz" : words[j].replace(/[^\w']/g, ""));
  await page.locator('[data-act="s3g:dcheck"]').click();
  await page.waitForSelector(".s3g-fb");
  const wrongWord = words[2].replace(/[^\w']/g, "").toLowerCase();

  await go("#/ielts/mistakes?d=desktop&t=light");
  await page.waitForSelector(".s4-mrow");
  check((await page.locator(".s4-mrow").count()) === 1 && (await page.locator(".s4-mrow").innerText()).includes(wrongWord), `error log shows the missed word "${wrongWord}"`);
  await shot("mistakes");
  const xp0 = await page.evaluate(() => EP.engine.xpToday());
  await page.fill(".s4-mx input", "wrong");
  await page.locator('[data-act="s4:mx-check"]').click();
  check((await page.locator(".s4-mrow.s4-fixed").count()) === 0, "wrong retry stays unfixed");
  await page.fill(".s4-mx input", wrongWord);
  await page.locator('[data-act="s4:mx-check"]').click();
  await page.waitForSelector(".s4-mrow.s4-fixed");
  check((await page.evaluate(() => EP.engine.xpToday())) === xp0 + 5, "fixing the error gives +5 XP");

  // 2) Tools: grade a pasted essay with the real grader
  await go("#/ielts/tools/wt2-check?d=desktop&t=light");
  await page.waitForSelector("#s6-essay");
  const essay = "Nowadays, many people believe that the government should pay for university education. I partly agree with this view, because free education help poor students but it also have some problems. Firstly, a lot of talented students from low-income families can not afford the tuition fees. If university is free, they will have chance to study and get good job in the future. However, the government have to spend a huge amount of money for this. In conclusion, free university is good idea but it must have a limit.";
  await page.fill("#s6-essay", essay + " " + essay);
  await shot("tool-check");
  await page.locator("#s6-grade").click();
  await page.waitForSelector(".s4-band", { timeout: 6000 });
  check(/^\d\.\d$/.test(await page.locator(".s4-bnum b").innerText()), "tool shows a real band");
  check((await page.locator(".s4-issue").count()) >= 1, "tool result lists real errors");

  // 3) Pronunciation: pass a step → progress
  await go("#/ielts/pronunciation/step/next?res=pass&save=1&from=road&node=pr1&d=desktop&t=light");
  await page.waitForTimeout(500);
  check(await page.evaluate(() => EP.engine.progress.list("pron").length >= 1), "passing a pronunciation step records progress");
  await shot("pron-result");
  await go("#/ielts/feedback?d=desktop&t=light");
  await page.waitForSelector(".s4-fb");
  check((await page.locator(".s4-fb").count()) >= 1, "feedback list shows the tool submission");
});
