// Shared helpers for tools/demo-flow-<module>.mjs: one Chrome, one context, a user flow in the static demo
// (docs/specs/design/demo/index.html opened with file://), then screenshots at 390 / 768 / 1440 × light / dark.
// Exit code 1 on a failed check, a console error or horizontal overflow. No parallel runs: one browser at a time.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) {
    try { return require(id); } catch { /* try next */ }
  }
  console.error("playwright-core not found: run npm install, or set PW_CORE=/path/to/node_modules/playwright-core");
  process.exit(2);
})();

const DEVICES = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };
const BASE = pathToFileURL(path.resolve("docs/specs/design/demo/index.html")).href;

export async function startFlow(name, { outDir = "docs/specs/design/screenshots", noShots = process.argv.includes("--no-shots") } = {}) {
  const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  let failures = 0;
  const ok = (cond, message) => { if (!cond) failures++; console.log(`${cond ? "ok  " : "FAIL"} ${message}`); };
  page.on("pageerror", (e) => ok(false, `pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|fonts\.g/.test(m.text())) ok(false, `console.error: ${m.text()}`); });
  if (!noShots) mkdirSync(outDir, { recursive: true });

  const f = {
    page, ok,
    go: async (hash, ms = 500) => { await page.goto(`${BASE}${hash}${hash.includes("?") ? "&" : "?"}d=desktop&t=light`); await page.reload(); await page.waitForTimeout(ms); },
    hash: () => page.evaluate(() => location.hash),
    text: (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : ""; }, sel),
    count: (sel) => page.evaluate((s) => document.querySelectorAll(s).length, sel),
    click: async (sel, ms = 250) => { await page.click(sel); await page.waitForTimeout(ms); },
    engine: (fn, arg) => page.evaluate(`(${fn.toString()})(EP.engine, ${JSON.stringify(arg ?? null)})`),
    // Click the primary "next" button until the page hash matches `until`; answers quiz options / typed boxes on the way.
    async walk({ until, next, opt, type, typeBtn, max = 60 }) {
      for (let i = 0; i < max; i++) {
        if (until.test(await f.hash())) return true;
        const o = opt && (await page.$(opt)); if (o) await o.click();
        const t = type && (await page.$(type)); if (t && typeBtn) { await t.fill("x"); await page.click(typeBtn); }
        await page.waitForTimeout(80);
        const n = await page.$(next); if (!n) return false;
        await n.click(); await page.waitForTimeout(150);
      }
      return false;
    },
    // Screenshots of the current state for every device × theme. `hash` is opened with ?d=…&t=…&shot=1.
    async shots(label, hash) {
      if (noShots) return;
      for (const [device, [w, h]] of Object.entries(DEVICES)) {
        for (const theme of ["light", "dark"]) {
          await page.setViewportSize({ width: w, height: h });
          await page.goto(`${BASE}${hash}${hash.includes("?") ? "&" : "?"}d=${device}&t=${theme}&shot=1`);
          await page.reload(); await page.waitForTimeout(500);
          const file = path.join(outDir, `flow-${name}-${label}-${device}-${theme}.png`);
          await page.screenshot({ path: file });
          const over = await page.evaluate(() => { const fr = document.getElementById("frame"), sc = fr.querySelector(".scroll") || fr.querySelector(".ex-body"); return Math.max(fr.scrollWidth - fr.clientWidth, sc ? sc.scrollWidth - sc.clientWidth : 0); });
          ok(over <= 0, `${path.basename(file)} no horizontal overflow${over > 0 ? ` (${over}px)` : ""}`);
        }
      }
      await page.setViewportSize({ width: 1440, height: 900 });
      await f.go(hash);   // back to the normal view (toolbar visible) for the next flow step
    },
    async finish() {
      await browser.close();
      console.log(failures ? `demo-flow ${name}: ${failures} failure(s)` : `demo-flow ${name}: OK`);
      process.exit(failures ? 1 : 0);
    }
  };
  return f;
}
