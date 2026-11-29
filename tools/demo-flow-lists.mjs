// Flow: shared long-list component (docs/specs/design/lists.md) on every list in the demo (#/kit/lists/<id>), real data.
// Checks totals, page size, diacritics-insensitive search, filters with counts, URL state, paging, "load more", size select and the 4 states.
// Usage: node tools/demo-flow-lists.mjs
import { run } from "./demo-flow-run.mjs";

const LISTS = {
  groups: [1032, 12], roots: [150, 12], words: [7589, 30], mine: [150, 30], colloc: [240, 10], phrasal: [80, 10], mistakes: [120, 30], grammar: [40, 12],
  dictation: [30, 12], shadowing: [60, 24], tests: [36, 12], history: [60, 10], writing: [30, 12], speaking: [24, 12], feedback: [45, 10],
  errors: [80, 10], samples: [45, 12], notifications: [70, 20], sounds: [44, 44],
};

await run("lists", async ({ page, go, check }) => {
  const total = () => page.evaluate(() => (document.querySelector(".ls-n b")?.textContent || "").replace(/\./g, ""));
  const shown = () => page.evaluate(() => document.querySelectorAll(".ls-grid > *, .ls-rows > li").length);
  const hash = () => page.evaluate(() => location.hash);
  for (const [id, [n, size]] of Object.entries(LISTS)) {
    await go(`#/kit/lists/${id}?d=desktop&t=light`);
    await page.waitForSelector(".ls-n", { timeout: 30000 });
    check((await total()) === String(n) && (await shown()) === Math.min(n, size), `${id}: ${n} results, first view shows ${Math.min(n, size)}`);
  }

  await go("#/kit/lists/groups?d=desktop&t=light");
  await page.waitForSelector(".ls-n");
  await page.click('.ls-pn[data-v="2"]'); await page.waitForTimeout(450);
  check((await hash()).includes("page=2") && (await page.textContent(".ls-pn.on")) === "2", "paging writes page=2 to the URL");
  await page.click('[data-act="list:f"][data-k="cefr"][data-v="B1"]'); await page.waitForTimeout(450);
  check((await total()) === "308" && (await page.textContent(".ls-pn.on")) === "1", "filter B1 → 308 results and back to page 1");
  await page.fill(".ls-q", "thuc pham"); await page.waitForTimeout(700);
  check((await total()) === "1" && (await hash()).includes("q=thuc+pham"), "search without accents finds 'thực phẩm' and writes q to the URL");
  await page.fill(".ls-q", "zzzzq"); await page.waitForTimeout(700);
  check((await page.textContent(".ls-none h2")).includes("zzzzq"), "no match → 'Không có kết quả cho …'");
  await page.click('.ls-none [data-act="list:clear"]'); await page.waitForTimeout(450);
  check((await total()) === "1032" && !(await hash()).includes("q="), "clear filters restores 1032 and clears the URL");
  await page.selectOption(".ls-psz", "2"); await page.waitForTimeout(450);
  check((await shown()) === 24, "size select 2× → 24 per page");
  await page.selectOption(".ls-psz", "1"); await page.waitForTimeout(450);

  await go("#/kit/lists/groups?d=desktop&t=light&cefr=B2&type=root&page=2");
  await page.waitForSelector(".ls-n");
  check((await total()) === "37" && (await page.textContent(".ls-pn.on")) === "2", "deep link ?cefr=B2&type=root&page=2 restores filters and page");

  await go("#/kit/lists/words?d=desktop&t=light");
  await page.waitForSelector(".ls-more");
  await page.click('[data-act="list:more"]'); await page.waitForTimeout(250);
  check((await shown()) === 60 && (await page.textContent(".ls-more .hint")).includes("60/7.589"), "'Xem thêm' adds 30 and shows 60/7.589");

  for (const [state, text] of [["loading", "Đang tải"], ["error", "Không tải được danh sách"], ["empty", "Chưa có nhóm từ"]]) {
    await go(`#/kit/lists/groups?d=desktop&t=light&state=${state}`);
    await page.waitForSelector(".ls");
    check((await page.innerText(".ls")).includes(text), `state=${state} shows "${text}"`);
  }
  await go("#/kit/lists/words?d=desktop&t=light&moreerr=1");
  await page.waitForSelector(".ls-more");
  await page.click('[data-act="list:more"]'); await page.waitForTimeout(200);
  check((await shown()) === 30 && (await page.innerText(".ls-more")).includes("Thử lại"), "error on 'Xem thêm' keeps 30 items and offers 'Thử lại'");
});
