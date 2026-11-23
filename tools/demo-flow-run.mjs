// Helpers for the real-practice flows (demo-flow-tests, demo-flow-dictation, demo-flow-write-speak, demo-flow-practice): `run(name, async ({page, go, shot, check}) => …)`; 3 sizes x light/dark shots.
// playwright-core is resolved from the repo, or from $PW_CORE (path to its folder).
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
export const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) {
    try { return require(id); } catch { /* try next */ }
  }
  console.error("playwright-core not found: run npm install, or set PW_CORE=/path/to/node_modules/playwright-core");
  process.exit(2);
})();

export const SIZES = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };
export const base = pathToFileURL(path.resolve("docs/specs/design/demo/index.html")).href;

export async function run(name, flow) {
  const args = process.argv.slice(2);
  const noShots = args.includes("--no-shots");
  const outDir = args.includes("--out") ? args[args.indexOf("--out") + 1] : "docs/specs/design/screenshots";
  if (!noShots) mkdirSync(outDir, { recursive: true });
  const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
  let problems = 0;
  const fail = (m) => { problems++; console.log(`FAIL ${name}: ${m}`); };
  const check = (cond, m) => { if (!cond) fail(m); else console.log(`ok   ${m}`); };
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => fail(`pageerror ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error") fail(`console.error ${m.text()}`); });
    const go = async (hash) => { await page.goto(`${base}${hash}`); await page.reload(); await page.waitForTimeout(300); };
    // Shots of the current screen: sizes x themes, reload so the layout is fresh; returns to the same hash.
    const shot = async (label) => {
      if (noShots) return;
      const url = page.url();
      for (const [dev, [w, h]] of Object.entries(SIZES)) for (const t of ["light", "dark"]) {
        await page.setViewportSize({ width: w, height: h });
        const sep = url.includes("?") ? "&" : "?";
        await page.goto(`${url.replace(/[?&]t=\w+/, "").replace(/[?&]d=\w+/, "")}${sep}d=${dev}&t=${t}`);
        await page.waitForTimeout(350);
        const over = await page.evaluate(() => { const f = document.getElementById("frame"), sc = f.querySelector(".scroll") || f.querySelector(".ex-body"); return Math.max(f.scrollWidth - f.clientWidth, sc ? sc.scrollWidth - sc.clientWidth : 0); });
        if (over > 0) fail(`horizontal overflow ${over}px at ${label} ${dev}-${t}`);
        await page.screenshot({ path: path.join(outDir, `flow-${name}-${label}-${dev}-${t}.png`), fullPage: false });
      }
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url); await page.waitForTimeout(250);
    };
    await flow({ page, go, shot, check, fail });
    await ctx.close();
  } finally { await browser.close(); }
  console.log(problems ? `${name}: ${problems} problem(s)` : `${name}: all good`);
  process.exit(problems ? 1 : 0);
}
