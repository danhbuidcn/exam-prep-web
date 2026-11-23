// Flow: Reading / Listening / mock tests with real data. Hub -> pick a test -> clock runs -> answer -> submit -> real band -> review -> history.
// Also: entering from the learning road (from=road) ends with the "back to road" button. Usage: node tools/demo-flow-tests.mjs [--no-shots]
import { run } from "./demo-flow-lib.mjs";

await run("tests", async ({ page, go, shot, check }) => {
  await go("#/ielts/mock-tests?tab=reading&d=desktop&t=light");
  await page.evaluate(() => { Object.keys(localStorage).filter((k) => k.startsWith("ep-demo")).forEach((k) => localStorage.removeItem(k)); });
  await go("#/ielts/mock-tests?tab=reading&d=desktop&t=light");
  await page.waitForSelector(".s2-test");
  check((await page.locator(".s2-test").count()) === 2, "Reading Academic hub lists 2 real tests");
  await shot("hub");
  await page.locator(".s2-test").first().click();
  await page.waitForSelector(".s2-dlg");
  await page.getByRole("button", { name: /Bắt đầu đề đầy đủ/ }).click().catch(async () => { await page.locator(".s2-dlg a.btn.pri").click(); });
  await page.waitForSelector(".s2-split");
  const t1 = await page.locator(".timer").first().innerText();
  await page.waitForTimeout(2200);
  const t2 = await page.locator(".timer").first().innerText();
  check(t1 !== t2, `clock ticks (${t1} -> ${t2})`);
  // answer the first 3 passages' questions with the real keys (all but the last 6 blank)
  const keys = await page.evaluate(() => {
    const t = REAL.tests.filter((x) => x.kind === "reading" && x.module === "academic")[0], out = [];
    t.sections.forEach((s) => s.groups.forEach((g) => g.questions.forEach((q) => out.push({ n: q.n, part: s.part, type: q.type, ans: q.answer[0] }))));
    return out;
  });
  const TF = { T: "TRUE", F: "FALSE", NG: "NOT GIVEN", Y: "YES", N: "NO" };
  let answered = 0;
  for (const part of [1, 2, 3]) {
    await page.locator(`[data-act="s2:part"][data-v="${part}"]`).first().click().catch(() => {});
    await page.locator(".s2-tabs-q, [data-act='s2:tabset'][data-v='questions']").first().click({ timeout: 300 }).catch(() => {});
    for (const k of keys.filter((x) => x.part === part && x.n <= 34)) {
      const inp = page.locator(`input[data-s2q="${k.n}"]`);
      if (await inp.count()) { await inp.fill(k.ans); answered++; continue; }
      const v = TF[k.ans] || k.ans, b = page.locator(`[data-act="s2:ans"][data-q="${k.n}"][data-v="${v}"]`);
      if (await b.count()) { await b.first().click(); answered++; }
    }
  }
  check(answered >= 25, `answered ${answered} questions from real data`);
  await shot("take");
  await page.getByRole("button", { name: /Nộp bài/ }).first().click();
  await page.waitForSelector(".s2-dlg");
  await shot("ask-submit");
  await page.getByRole("button", { name: /Vẫn nộp/ }).click();
  await page.waitForSelector(".s2-score");
  const band = await page.locator(".s2-band b").first().innerText();
  check(/^\d\.\d$/.test(band), `result shows a real band (${band})`);
  const score = await page.locator(".s2-big").first().innerText();
  check(/^\d+\/40$/.test(score), `result shows raw score ${score}`);
  const prog = await page.evaluate(() => EP.engine.progress.list("reading").length);
  check(prog === 1, "progress.done recorded the reading test");
  await shot("result");
  await page.locator('[data-act="s2:open"]').first().click();
  check((await page.locator(".s2-why").count()) > 0, "review shows the explanation");
  await go("#/ielts/mock-tests?view=history&d=desktop&t=light");
  await page.waitForSelector(".s2-hist");
  check((await page.locator(".s2-hist").count()) >= 1, "history lists the attempt just made");
  await go("#/ielts/error-log?d=desktop&t=light");
  await page.waitForSelector(".s2-err");
  check((await page.locator(".s2-err").count()) >= 1, "error log lists wrong answers from the attempt");
  await shot("error-log");

  // Listening: audio card + parts practice from the road
  await go("#/ielts/listening/L1?parts=1&feedback=end&from=road&node=b1&d=desktop&t=light");
  await page.waitForSelector(".s2-audio");
  check((await page.locator(".s2-audio .s2-pb").count()) === 1, "listening shows the player");
  await shot("listening");
  await page.locator('input[data-s2q="1"]').fill("Hargreaves");
  await page.getByRole("button", { name: /Hoàn thành/ }).first().click();
  await page.getByRole("button", { name: /Vẫn nộp/ }).click();
  await page.waitForSelector(".s2-score");
  check((await page.locator('[data-act="r:finish"]').count()) === 1, "from road: result has the back-to-road button");
});
