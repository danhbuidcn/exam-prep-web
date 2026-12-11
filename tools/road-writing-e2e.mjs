// Browser test + screenshots of sentence and paragraph writing opened from the learning road (S4 F9), at 390 / 768 / 1440 × light / dark.
// Needs AI_PROVIDER=fake on the app for the writing feedback, and the env of tools/browser-e2e-kit.mjs. One browser, no parallel runs. Exit code 1 on any failed check, overflow or console error.
// Usage: node tools/road-writing-e2e.mjs [--base http://localhost:3011] [--out docs/reviews/2026-11-20-road-tiers] [--no-shots]
import { DEVICES, THEMES, startRun } from "./browser-e2e-kit.mjs";

const run = startRun({ name: "road-writing-e2e", out: "docs/reviews/2026-11-20-road-tiers", base: "http://localhost:3011" });
const { ok, rest, api, base, overflow, shot } = run;
const open = (device, theme) => run.open(device, theme);

await run.createUser("Road Tester");
await run.launch();

async function walk() {
  {
    await run.patchProfile("ielts_profiles", { road_start_unit: 3 });
    let road = await api("GET", "/ielts/road");
    ok(road.current.key === "3", `start unit 3: foundation (${road.current.key})`);
    for (const item of road.current.steps[0].items.filter((i) => !i.done)) await api("POST", `/ielts/road/items/${item.id}/done`);
    road = await api("GET", "/ielts/road");
    const short = road.current.steps.flatMap((s) => s.items).find((i) => i.kind === "writing_sentence" && i.href);
    ok(Boolean(short) && /\/ielts\/writing\/short\?mode=sentence&unit=3&from=road&node=u3s2i3/.test(short.href), `step 2 links sentence writing (${short?.href})`);
    const SENTENCES = "Last weekend I go to the beach with my family. She help her mother at home every day. In the evening we watched a long film at home.";
    const PARAGRAPH =
      "The person who I admire most is my aunt Lan, a nurse in Hanoi. She works in a hospital which is always busy, and she always help her patients with a smile. " +
      "Last year, when my grandfather was ill, she stayed with him every night after work. She even cooked his favourite soup and read the newspaper to him. " +
      "She also teaches me how to stay calm when things go wrong at school or at home. I admire her because she is kind, patient and hard-working.";
    for (const [device] of Object.entries(DEVICES)) {
      for (const theme of THEMES) {
        const tag = `${device}-${theme}`;
        const { context, page } = await open(device, theme);
        await page.goto(`${base}${short.href}`);
        await page.waitForSelector("[data-testid=sw-text]");
        ok((await page.locator("header button[aria-label='Lộ trình']").count()) === 1, `${tag}: short writing exits to "Lộ trình"`);
        ok(await page.locator("[data-testid=sw-submit]").isDisabled(), `${tag}: submit is off while empty`);
        ok((await overflow(page)) <= 0, `${tag}: no overflow on sentence writing`);
        await shot(page, `sw-01-viet-cau-trong-${tag}`);
        await page.fill("[data-testid=sw-text]", SENTENCES.split(". ").slice(0, 2).join(". ") + ".");
        ok((await page.locator("[data-testid=sw-count]").innerText()).includes("2/3"), `${tag}: counts 2/3 sentences`);
        await shot(page, `sw-02-viet-cau-dang-go-${tag}`);
        await page.fill("[data-testid=sw-text]", SENTENCES);
        await page.locator("[data-testid=sw-submit]").click();
        await page.waitForSelector("[data-testid=sw-sentences]", { timeout: 30000 });
        await page.waitForSelector("[data-testid=road-finish] a", { timeout: 15000 });
        await page.waitForFunction(() => !document.querySelector("[data-testid=road-finish]")?.textContent?.includes("…"), null, { timeout: 15000 }).catch(async () => {
          ok(false, `${tag}: road finish still saving: ${(await page.locator("[data-testid=road-finish]").innerText()).replace(/\n/g, " | ")}`);
        });
        ok((await page.locator("[data-testid=sw-sentences] > li").count()) === 3, `${tag}: one comment per sentence`);
        ok((await page.locator("[data-testid=sw-sentences] del").count()) >= 1, `${tag}: a mistake is struck through`);
        ok((await overflow(page)) <= 0, `${tag}: no overflow on the result`);
        await shot(page, `sw-03-viet-cau-ket-qua-${tag}`);
        await page.goto(`${base}/ielts/writing/short?mode=paragraph&unit=9`);
        await page.waitForSelector("[data-testid=sw-text]");
        await page.fill("[data-testid=sw-text]", PARAGRAPH.split(". ").slice(0, 3).join(". ") + ".");
        await shot(page, `sw-04-viet-doan-dang-go-${tag}`);
        await page.fill("[data-testid=sw-text]", PARAGRAPH);
        await page.locator("[data-testid=sw-submit]").click();
        await page.waitForSelector("[data-testid=sw-sentences]", { timeout: 30000 });
        ok((await page.getByText(/Cấu trúc đoạn/).count()) >= 1, `${tag}: paragraph result has the structure card`);
        ok((await overflow(page)) <= 0, `${tag}: no overflow on the paragraph result`);
        await shot(page, `sw-05-viet-doan-ket-qua-${tag}`);
        await context.close();
      }
    }
  }

}

await walk().then(() => run.finish(), run.finish);
