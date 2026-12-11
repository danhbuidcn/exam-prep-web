// Browser test for Q30b (step-back navigation) on the word-group session against a running app (web on $BASE + local Supabase).
// Creates a throwaway user. Checks: no step toast; header Back, Alt+← and the progress segments go back; a reload keeps the step and the answers;
// going forward again keeps the position; an answered step shows read-only after back/forward; the header never overflows at 390px.
// Needs: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY. Exit code 1 on any failed check.
// Usage: node tools/step-back-e2e.mjs [--base http://localhost:3002] [--out docs/reviews/2026-11-29-step-back] [--no-shots]
import path from "node:path";
import { startRun } from "./browser-e2e-kit.mjs";

const run = startRun({ name: "step-back-e2e", out: "docs/reviews/2026-11-29-step-back" });
const { ok, base, shots, outDir } = run;

await run.createUser("Lan");
await run.launch();

async function walk() {
  for (const name of ["mobile", "desktop"]) {
    const { context, page } = await run.open(name, "light", { ignoreErrors: /^Switched to client rendering/, watchConsole: false });

    await page.goto(`${base}/ielts/vocab?tab=groups`);
    const href = await page.locator("a[href^='/ielts/vocab/group/']").first().getAttribute("href", { timeout: 60000 });
    await page.goto(`${base}${href}`);
    const counter = page.locator("header span.tabular-nums");
    const pos = async () => Number((await counter.textContent()).split("/")[0]);
    await counter.waitFor({ timeout: 60000 });
    const nextBtn = () => page.locator("div[data-testid^='group-step-'] button.font-bold").last();

    ok((await pos()) === 1 && await page.locator("header").getByRole("button", { name: "Quay lại" }).isDisabled(), `[${name}] Back is disabled on the first step`);
    for (let i = 0; i < 3; i++) await nextBtn().click();
    ok((await pos()) === 4, `[${name}] 3 × Next → step 4`);
    ok((await page.getByText(/Đã sang bước/).count()) === 0, `[${name}] no "moved to step" toast`);
    await page.keyboard.press("Alt+ArrowLeft");
    ok((await pos()) === 3, `[${name}] Alt+← → step 3`);
    await page.keyboard.press("Alt+ArrowLeft");
    ok((await pos()) === 2, `[${name}] Alt+← → step 2`);
    await page.locator("header").getByRole("button", { name: "Quay lại" }).click();
    ok((await pos()) === 1, `[${name}] header Back → step 1`);
    await page.getByRole("button", { name: "Về bước 4" }).click({ force: true });
    ok((await pos()) === 4, `[${name}] progress segment jumps to a reached step`);
    ok((await page.getByRole("button", { name: "Về bước 6" }).isDisabled()), `[${name}] unreached segment is disabled`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(overflow <= 0, `[${name}] no horizontal overflow (${overflow})`);

    if (name === "desktop") {
      for (let guard = 0; guard < 30 && (await page.locator("[data-testid='group-step-match']").count()) === 0; guard++) await nextBtn().click();
      const match = page.locator("[data-testid='group-step-match']");
      ok((await match.count()) === 1, "[desktop] reached the match step");
      const openWords = match.locator("li > button:first-child:not([disabled])");
      const openDefs = match.locator("li > button:last-child:not([disabled])");
      for (let guard = 0; guard < 40 && (await openWords.count()) > 0; guard++) {
        const left = await openWords.count();
        await openWords.first().click();
        for (let d = 0; d < (await openDefs.count()) && (await openWords.count()) === left; d++) await openDefs.nth(d).click();
      }
      const rows = await match.locator("li").evaluateAll((items) => items.map((li) => li.querySelectorAll("button")[0].getBoundingClientRect().top === li.querySelectorAll("button")[1].getBoundingClientRect().top && li.querySelectorAll("button")[0].getBoundingClientRect().height === li.querySelectorAll("button")[1].getBoundingClientRect().height));
      ok(rows.length > 0 && rows.every(Boolean), "[desktop] both cells of every row share the same top and height");
      ok(await match.locator("button.font-bold").isEnabled(), "[desktop] match solved, Next enabled");
      await page.keyboard.press("Alt+ArrowLeft");
      ok((await page.locator("[data-testid='group-step-match']").count()) === 0, "[desktop] back leaves the match step");
      const before = await pos();
      await nextBtn().click();
      ok((await pos()) === before + 1, "[desktop] forward again reaches the match step");
      const allDisabled = (await page.locator("[data-testid='group-step-match'] li > button:not([disabled])").count()) === 0;
      ok(allDisabled, "[desktop] the solved match step still shows its answers (read-only)");
      const stepNow = await pos();
      await page.reload();
      await counter.waitFor({ timeout: 60000 });
      for (let wait = 0; wait < 50 && (await pos()) !== stepNow; wait++) await page.waitForTimeout(100);
      ok((await pos()) === stepNow, `[desktop] reload keeps step ${stepNow}`);
      ok((await page.locator("[data-testid='group-step-match'] li > button:not([disabled])").count()) === 0 && (await page.locator("[data-testid='group-step-match'] button.font-bold").isEnabled()), "[desktop] reload keeps the solved match");
      await page.keyboard.press("Alt+ArrowLeft");
      ok((await pos()) === stepNow - 1, "[desktop] Back works after a reload");
      await page.evaluate(() => {
        window.__spoken = [];
        window.speechSynthesis.speak = (u) => window.__spoken.push({ text: u.text, rate: u.rate });
      });
      await nextBtn().click();
      for (let guard = 0; guard < 30 && (await page.locator("[data-testid='group-step-listen']").count()) === 0 && (await page.locator("[data-testid='group-step-write'], [data-testid='group-step-done']").count()) === 0; guard++) {
        const option = page.locator("div[data-testid^='group-step-'] button.min-h-12").first();
        if ((await option.count()) && (await option.isEnabled())) await option.click();
        const showAnswer = page.locator("div[data-testid^='group-step-']:not([hidden])").getByRole("button", { name: "Xem đáp án" });
        if (await showAnswer.count()) await showAnswer.click();
        await nextBtn().click();
      }
      const listen = page.locator("[data-testid='group-step-listen']");
      if ((await listen.count()) === 0) console.log("skip listen checks: this group has no listen exercise");
      else {
        await listen.getByRole("button", { name: "0.5×" }).click();
        await listen.getByRole("button", { name: "Nghe", exact: true }).click();
        const box = listen.getByRole("textbox");
        await box.fill("zzzz");
        await page.keyboard.press("Control");
        const spoken = await page.evaluate(() => window.__spoken);
        ok(spoken.length === 2 && spoken.every((u) => u.rate === 0.5), `[desktop] Listen + Ctrl replay both speak at 0.5× (${JSON.stringify(spoken.map((u) => u.rate))})`);
        ok((await box.inputValue()) === "zzzz", "[desktop] Ctrl does not touch the typed text");
        await box.press("Enter");
        ok((await listen.getByText(/Gợi ý: bắt đầu bằng/).count()) === 1 && (await listen.getByText(/Đáp án:/).count()) === 0 && (await box.isEditable()), "[desktop] first wrong answer: hint, no answer yet, box still editable");
        ok((await listen.getByRole("button", { name: "Thử lại" }).count()) === 1, "[desktop] the check button became Retry");
        await page.reload();
        for (let wait = 0; wait < 50 && (await page.locator("[data-testid='group-step-listen'] input").count() === 0 || (await page.locator("[data-testid='group-step-listen'] input").inputValue()) === ""); wait++) await page.waitForTimeout(100);
        ok((await page.locator("[data-testid='group-step-listen']").getByRole("textbox").inputValue()) === "zzzz", "[desktop] reload keeps the typed text on the listen step");
        ok((await page.locator("[data-testid='group-step-listen']").getByRole("button", { name: "0.5×" }).getAttribute("aria-pressed")) === "true", "[desktop] reload keeps the chosen speed");
        if (shots) await page.screenshot({ path: path.join(outDir, "listen-1440.png") });
      }
      if (shots) await page.screenshot({ path: path.join(outDir, "review-1440.png") });
    }
    if (name === "desktop") {
      await page.goto(`${base}/ielts/grammar`);
      await page.waitForSelector("a[href^='/ielts/grammar/']", { timeout: 60000 });
      let lesson = null;
      const topics = await page.locator("a[href^='/ielts/grammar/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      console.log("grammar links:", topics.slice(0, 8).join(" "));
      lesson = topics.find((h) => /^\/ielts\/grammar\/[^/?]+\/[^/?]+$/.test(h)) ?? null;
      if (!lesson) {
        const topic = topics.find((h) => /^\/ielts\/grammar\/[^/?]+$/.test(h) && !/check|mistakes|sets/.test(h));
        await page.goto(`${base}${topic}`);
        await page.waitForSelector(`a[href^='${topic}/']`, { timeout: 60000 });
        lesson = await page.locator(`a[href^='${topic}/']`).first().getAttribute("href");
      }
      await page.goto(`${base}${lesson}/practice`);
      const label = page.locator("header span.tabular-nums");
      await label.waitFor({ timeout: 60000 });
      const q = async () => Number((await label.textContent()).match(/(\d+)\s*\/\s*\d+/)[1]);
      const answer = async () => {
        const radio = page.getByRole("radio").first();
        if (await radio.count()) await radio.click(); else await page.getByLabel("Đáp án").fill("zzz");
        await page.keyboard.press("Enter");
        await page.getByRole("status").filter({ hasText: /Chính xác|Chưa đúng|Đúng|Sai/ }).first().waitFor({ timeout: 15000 });
        const showAnswer = page.getByRole("button", { name: "Xem đáp án" });
        if (await showAnswer.count()) await showAnswer.click();
      };
      const first = await q();
      await answer();
      await page.keyboard.press("Enter");
      ok((await q()) === first + 1, "[grammar] Enter after the result goes to the next question");
      await page.keyboard.press("Alt+ArrowLeft");
      ok((await q()) === first, "[grammar] Alt+← returns to the answered question");
      const radio = page.getByRole("radio").first();
      const input = page.getByLabel("Đáp án");
      ok((await radio.count()) ? await radio.isDisabled() : await input.isDisabled(), "[grammar] the answered question is read-only");
      if ((await input.count()) && !(await radio.count())) ok((await input.inputValue()) === "zzz", "[grammar] the typed answer is still shown");
      await page.keyboard.press("Enter");
      ok((await q()) === first, "[grammar] Enter on a reviewed question does not skip ahead");
      await page.locator("header ol button", { hasText: new RegExp(`^${first + 1}$`) }).click();
      ok((await q()) === first + 1, "[grammar] the question strip jumps forward to a reached question");
      if (shots) await page.screenshot({ path: path.join(outDir, "grammar-1440.png") });
    }
    if (name === "desktop") {
      await page.goto(`${base}/ielts/dictation`);
      await page.waitForSelector("a[href^='/ielts/dictation/']", { timeout: 60000 });
      const lessonHref = await page.locator("a[href^='/ielts/dictation/']").first().getAttribute("href");
      await page.goto(`${base}${lessonHref}${lessonHref.includes("?") ? "&" : "?"}mode=blanks`);
      const boxes = page.locator("main input[lang], main span.inline-grid input");
      await boxes.first().waitFor({ timeout: 60000 });
      const n = await boxes.count();
      for (let k = 0; k < n; k++) await boxes.nth(k).fill("zzz");
      await page.getByRole("button", { name: /^Chấm/ }).click();
      await page.getByRole("button", { name: "Câu tiếp" }).click({ timeout: 20000 });
      ok(/Câu 2\//.test(await page.locator("header").innerText()), "[dictation] Next → sentence 2");
      await page.locator("header").getByRole("button", { name: "Quay lại" }).click();
      ok(/Câu 1\//.test(await page.locator("header").innerText()), "[dictation] Back → sentence 1");
      ok((await boxes.first().inputValue()) === "zzz" && (await boxes.first().getAttribute("readonly")) !== null, "[dictation] the graded sentence keeps its answer, read-only");
      ok(await page.getByRole("button", { name: "Câu tiếp" }).isVisible(), "[dictation] the result panel is shown again");
      if (shots) await page.screenshot({ path: path.join(outDir, "dictation-1440.png") });
    }
    await context.close();
  }
}

await walk().then(() => run.finish(), run.finish);
