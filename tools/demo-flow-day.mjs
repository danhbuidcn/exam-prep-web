// One whole study day in the static demo, in one browser context with persisted state:
// survey -> road -> vocab group -> grammar lesson -> reading test -> dictation -> writing -> overview -> "next day" (due words, streak +1).
// Prints every break as FAIL and keeps going. Usage: node tools/demo-flow-day.mjs
import { startFlow } from "./demo-flow-lib.mjs";
const f = await startFlow("day", { noShots: true });
const { ok, page } = f;
const step = async (name, fn) => { try { await fn(); } catch (e) { ok(false, `${name}: ${String(e.message).split("\n")[0]}`); } };
const eng = (fn, a) => f.engine(fn, a);

await step("reset", async () => {
  await f.go("#/ielts/plan");
  await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("ep-demo")).forEach((k) => localStorage.removeItem(k)));
});

await step("survey", async () => {
  await f.go("#/onboarding/10?s=demo");
  await f.click('[data-act="s1:obnext"]', 600);
  ok(/onboarding\/ready/.test(await f.hash()), "survey finished -> ready screen");
  await page.evaluate(() => localStorage.setItem("ep-demo:s1-account:survey", JSON.stringify({ name: "Nguyễn Thị Phương Anh", current: "4.5", target: "7.0", minutes: "60" })));
});

let streak0, xp0;
await step("road", async () => {
  await f.go("#/ielts/plan?s=live");
  streak0 = await eng((e) => e.streak()); xp0 = await eng((e) => e.xpToday());
  ok((await f.count(".road-un.lit")) === 1, `road: one lit step (${await f.text(".rtop .rms-t")})`);
  await f.click(".road-un.lit");
  const items = await page.evaluate(() => [...document.querySelectorAll('.rwi [data-act="r:start"]')].map((b) => b.dataset.id + ":" + (b.closest(".rwi").innerText.split("\n")[0] || "")));
  console.log("road items:", items.join(" | "));
});

await step("vocab group", async () => {
  const id = await page.evaluate(() => { const b = [...document.querySelectorAll('.rwi [data-act="r:start"]')].find((x) => /Học nhóm/i.test(x.closest(".rwi").innerText)); return b && b.dataset.id; });
  ok(!!id, `road has a vocab item (${id})`);
  await f.click(`[data-act="r:start"][data-id="${id}"]`, 800);
  ok(/vocab\/g\//.test(await f.hash()), "opens a real vocab group");
  const done = await f.walk({ until: /step=done/, next: ".s3v-foot .btn.pri:not([disabled])", opt: ".s3v-opts .s3v-o:not([aria-disabled])", type: "#f-ans:not([disabled])", typeBtn: '[data-act="s3v:gcheck"]' });
  ok(done, "vocab group reached done");
  await f.click('[data-act="r:finish"]', 600);
  ok(/ielts\/plan/.test(await f.hash()), "vocab: back to road");
  ok((await eng((e) => e.srs.count())) >= 6, "words entered the review schedule");
});

await step("grammar", async () => {
  await f.go("#/ielts/grammar/a1a2/to-be/1?from=road&node=b1m2", 700);
  await f.click(".s3g-prac a.btn.pri", 500);
  for (let i = 0; i < 40; i++) {
    const st = await page.evaluate(() => {
      const m = /grammar\/([^/]+)\/([^/]+)\/([^/?]+)/.exec(location.hash);
      const t = REAL.grammar.find((x) => x.code === m[1]).topics.find((x) => x.slug === m[2]).lessons.find((x) => x.slug === m[3]);
      const lab = document.querySelector(".ex-cnt"); const cur = lab ? +/(\d+)\//.exec(lab.textContent)[1] : 0;
      return { ex: t.exercises[cur - 1] || null };
    });
    if (!st.ex) break;
    if (st.ex.type === "recognition") await page.click(`.s3g-rq .opt:nth-child(${"ABCD".indexOf(st.ex.answers[0]) + 1})`);
    else { await page.fill("#f-rga", st.ex.answers[0]); await page.click('[data-act="s3g:rgcheck"]'); }
    await page.waitForTimeout(60);
    const nx = await page.$('[data-act="s3g:rgnext"]:not([disabled]), [data-act="s3g:rgfin"]:not([disabled])'); if (!nx) break;
    const fin = (await nx.getAttribute("data-act")) === "s3g:rgfin"; await nx.click(); await page.waitForTimeout(80); if (fin) break;
  }
  ok(/100%/.test(await f.text(".s3g-sum")), "grammar result 100%");
  await f.click('[data-act="r:finish"]', 600);
  ok(await eng((e) => e.progress.isDone("road", "b1m2")), "grammar road item ticked");
});

await step("reading", async () => {
  await f.go("#/ielts/mock-tests?tab=reading");
  await page.locator(".s2-test").first().click();
  await page.waitForSelector(".s2-dlg");
  await page.locator(".s2-dlg a.btn.pri").click();
  await page.waitForSelector(".s2-split");
  const keys = await page.evaluate(() => { const t = REAL.tests.filter((x) => x.kind === "reading" && x.module === "academic")[0], o = []; t.sections.forEach((s) => s.groups.forEach((g) => g.questions.forEach((q) => o.push({ n: q.n, part: s.part, ans: q.answer[0] })))); return o; });
  const TF = { T: "TRUE", F: "FALSE", NG: "NOT GIVEN", Y: "YES", N: "NO" };
  let n = 0;
  for (const part of [1, 2, 3]) {
    await page.locator(`[data-act="s2:part"][data-v="${part}"]`).first().click().catch(() => {});
    await page.locator("[data-act='s2:tabset'][data-v='questions']").first().click({ timeout: 300 }).catch(() => {});
    for (const k of keys.filter((x) => x.part === part)) {
      const inp = page.locator(`input[data-s2q="${k.n}"]`);
      if (await inp.count()) { await inp.fill(k.ans); n++; continue; }
      const b = page.locator(`[data-act="s2:ans"][data-q="${k.n}"][data-v="${TF[k.ans] || k.ans}"]`);
      if (await b.count()) { await b.first().click(); n++; }
    }
  }
  ok(n >= 30, `reading: answered ${n} questions`);
  await page.getByRole("button", { name: /Nộp bài/ }).first().click();
  await page.getByRole("button", { name: /Vẫn nộp/ }).click().catch(() => {});
  await page.waitForSelector(".s2-score", { timeout: 4000 });
  console.log("reading result:", await f.text(".s2-score"));
  ok(/^\d\.\d$/.test(await page.locator(".s2-band b").first().innerText()), "reading shows band");
});

await step("dictation", async () => {
  await f.go("#/ielts/dictation", 700);
  const lesson = await page.evaluate(() => REAL.dictation[0]);
  await f.go(`#/ielts/dictation/${lesson.id}?mode=full`, 600);
  await page.waitForSelector(".s3g-dline");
  for (let i = 0; i < lesson.sentences.length; i++) {
    const words = lesson.sentences[i].text.split(" ");
    for (let j = 0; j < words.length; j++) { const inp = page.locator(`input[data-s3g="d"][data-j="${j}"]`); if (await inp.count()) await inp.fill(words[j].replace(/[^\w']/g, "")); }
    await page.locator('[data-act="s3g:dcheck"]').click(); await page.waitForSelector(".s3g-fb");
    await page.locator('[data-act="s3g:dnext"]').click();
  }
  await page.waitForSelector(".s3g-sum");
  ok(await eng((e) => e.progress.list("dictation").length >= 1), "dictation recorded");
});

await step("writing", async () => {
  await f.go("#/ielts/writing/w1?task=2", 600);
  await page.waitForSelector(".s4-ta");
  await page.fill(".s4-ta", "Nowadays, many people believe that the government should pay for university education. I partly agree because free education help poor students but it also have some problems. ".repeat(8));
  await page.locator('[data-act="s4:wsubmit"]').first().click();
  await page.waitForSelector(".s4-band", { timeout: 6000 });
  ok(/^\d\.\d$/.test(await page.locator(".s4-bnum b").innerText()), "writing band shown");
});

await step("overview", async () => {
  await f.go("#/ielts/plan?s=live", 500);
  await f.go("#/ielts/dashboard", 600).catch(() => {});
  console.log("hash:", await f.hash(), "| streak", await eng((e) => e.streak()), "| xpToday", await eng((e) => e.xpToday()), "| goal", await eng((e) => e.dailyGoalMet()));
  ok(await eng((e) => e.xpToday()) > xp0, "XP today grew");
  ok(await eng((e) => e.dailyGoalMet()), "daily goal met");
});

await step("next day", async () => {
  await f.go("#/ielts/plan?s=live", 400);
  const s1 = await eng((e) => e.streak());
  await f.click("#nextday", 400);
  const due = await eng((e) => e.srs.due().length);
  ok(due > 0, `next day: ${due} words due`);
  await f.go("#/ielts/vocab", 700);
  console.log("vocab home mentions review:", /ôn/i.test(await f.text(".scroll")));
  // do something today to extend the streak
  await eng((e) => e.progress.done("probe", "x", { xp: 5 }));
  const s2 = await eng((e) => e.streak());
  ok(s2 === s1 + 1, `streak +1 after next day (${s1} -> ${s2})`);
});
await f.finish();
