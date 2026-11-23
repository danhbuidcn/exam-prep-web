// Flow: Writing + Speaking + Impromptu with real prompts. Enter from the learning road, write / record (simulated, no microphone), submit,
// "grading" for 1.5 s, then band + 4 criteria + underlined errors; results land in Feedback and the shared error log. Usage: node tools/demo-flow-write-speak.mjs [--no-shots]
import { run } from "./demo-flow-run.mjs";

const ESSAY = "Nowadays, many people believe that the government should pay for university education. I partly agree with this view, because free education help poor students but it also have some problems. Firstly, a lot of talented students from low-income families can not afford the tuition fees. If university is free, they will have chance to study and get good job in the future. However, the government have to spend a huge amount of money for this. As a result, there might be less money for hospitals and roads, which is also important. In my opinion, students should pay a small part of the fee, so they will study more seriously. In conclusion, free university is good idea but it must have a limit. " .repeat(2);

await run("write-speak", async ({ page, go, shot, check }) => {
  await go("#/ielts/writing?d=desktop&t=light");
  await page.evaluate(() => { Object.keys(localStorage).filter((k) => k.startsWith("ep-demo")).forEach((k) => localStorage.removeItem(k)); });
  await go("#/ielts/writing?d=desktop&t=light");
  await page.waitForSelector(".s4-test");
  const n = await page.locator(".s4-test").count();
  check(n >= 6, `writing list shows real tests (${n} on this page)`);
  await shot("writing-list");
  await go("#/ielts/writing/w4?task=1&from=road&node=w1&d=desktop&t=light");
  await page.waitForSelector(".s4-ta");
  check((await page.locator(".s4-chart rect").count()) > 3, "Task 1 bar chart of the real test is drawn");
  const t1 = await page.locator(".timer").first().innerText();
  await page.waitForTimeout(2100);
  check(t1 !== (await page.locator(".timer").first().innerText()), "writing clock ticks");
  await go("#/ielts/writing/w1?task=2&from=road&node=w1&d=desktop&t=light");
  await page.waitForSelector(".s4-ta");
  await page.fill(".s4-ta", ESSAY);
  check(/^\d+ \/ 250 từ/.test(await page.locator("#s4-wc").innerText()) && !/^0 /.test(await page.locator("#s4-wc").innerText()), "real word counter");
  await shot("writing");
  await page.locator('[data-act="s4:wsubmit"]').first().click();
  await page.waitForSelector(".s4-state");
  check((await page.locator(".s4-state h2").innerText()).includes("Đang chấm"), "shows the grading state first");
  await page.waitForSelector(".s4-band", { timeout: 6000 });
  const band = await page.locator(".s4-bnum b").innerText();
  check(/^\d\.\d$/.test(band), `band ${band} after grading`);
  check((await page.locator(".s4-cell").count()) === 4, "4 criteria bands");
  await page.locator('[data-act="s4:mode"][data-v="mark"]').click();
  check((await page.locator(".s4-mk").count()) >= 1, "errors underlined in the essay");
  check((await page.locator('[data-act="r:finish"]').count()) === 1, "from road: back-to-road button");
  await shot("writing-result");
  check(await page.evaluate(() => EP.engine.progress.list("writing").length === 1), "progress.done recorded the writing");
  check(await page.evaluate(() => JSON.parse(localStorage.getItem("ep-demo:real-errors:list") || "[]").some((e) => e.src === "writing")), "errors went to the shared error log");

  await go("#/ielts/speaking/s1?parts=1&live=1&from=road&node=sp1&d=desktop&t=light");
  await page.waitForSelector(".s4-sright");
  await shot("speaking");
  const total = await page.evaluate(() => REAL.speaking.tests[0].part1.reduce((a, g) => a + g.questions.length, 0));
  for (let i = 0; i < total; i++) {
    await page.locator('[data-act="s4:sp-start"]').click();
    await page.waitForTimeout(2300);
    await page.locator('[data-act="s4:sp-stop"]').click();
  }
  await page.waitForSelector(".s4-band", { timeout: 8000 });
  check(/^\d\.\d$/.test(await page.locator(".s4-bnum b").innerText()), "speaking band after grading");
  check((await page.locator(".s4-ans").count()) === total, `all ${total} answers listed`);
  await shot("speaking-result");
  // Short writing from the road: 3 sentences, one with a real mistake
  await go("#/ielts/writing/short?mode=sentence&from=road&node=b3w&d=desktop&t=light");
  await page.waitForSelector("#sw-ta");
  await page.fill("#sw-ta", "Last weekend I visited my grandparents. We can not forget that day. It was a very good day for us.");
  await page.locator('.ex-top [data-act="sw:submit"]').click();
  await page.waitForSelector(".sw-score", { timeout: 6000 });
  check((await page.locator(".sw-del").count()) >= 1, "short writing marks the real mistake (can not)");
  check((await page.locator('[data-act="r:finish"]').count()) >= 1, "short writing: back-to-road button");
  check(await page.evaluate(() => EP.engine.progress.list("writing_short").length === 1), "short writing recorded in progress");
  await go("#/ielts/feedback?d=desktop&t=light");
  await page.waitForSelector(".s4-fb");
  check(await page.evaluate(() => /Writing Test 1/.test(document.body.innerText) && /Speaking Test 1/.test(document.body.innerText)), "Feedback list shows both submissions");
  await shot("feedback");
});
