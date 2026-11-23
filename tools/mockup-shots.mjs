// Screenshots of the whole mockup (docs/specs/design/demo): every screen in the registry × 390 / 768 / 1440 × light / dark.
// Prints horizontal overflow and page/console errors; exit code 1 if any. Uses playwright-core + local Chrome.
// playwright-core is resolved from the repo, or from $PW_CORE (path to its folder) when this worktree has no node_modules.
// Usage: node tools/mockup-shots.mjs [--out dir] [--module id] [--only mobile|tablet|desktop|wide] [--theme light|dark] [--wait 400] [--match text]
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

const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const outDir = flag("--out", "docs/specs/design/screenshots");
const onlyModule = flag("--module");
const onlyDevice = flag("--only");
const onlyTheme = flag("--theme");
const match = flag("--match");
const wait = Number(flag("--wait", 400));
const demoDir = flag("--demo", "docs/specs/design/demo");
mkdirSync(outDir, { recursive: true });
const base = pathToFileURL(path.resolve(demoDir, "index.html")).href;
const devices = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900], wide: [1920, 1080] };
const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
let problems = 0;
try {
  const probe = await browser.newPage();
  await probe.goto(`${base}#/ielts/plan?shot=1`);
  await probe.waitForFunction(() => window.EP && EP.modules.length);
  let screens = await probe.evaluate(() => EP.screens());
  await probe.close();
  if (onlyModule) screens = screens.filter((s) => s.module === onlyModule);
  const counter = {};
  screens.forEach((s) => { counter[s.module] = (counter[s.module] || 0) + 1; s.name = `${s.module}-${String(counter[s.module]).padStart(2, "0")}-${slug(s.label)}`; });
  if (match) screens = screens.filter((s) => (s.label + s.hash).includes(match)); // after numbering: --match keeps the module's file names
  console.log(`${screens.length} screens`);
  for (const [device, [width, height]] of Object.entries(devices)) {
    if (onlyDevice && onlyDevice !== device) continue;
    for (const theme of ["light", "dark"]) {
      if (onlyTheme && onlyTheme !== theme) continue;
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "no-preference" });
      const page = await context.newPage();
      let where = "";
      page.on("pageerror", (e) => { problems++; console.log(`pageerror ${where}: ${e.message}`); });
      page.on("console", (m) => { if (m.type() === "error") { problems++; console.log(`console.error ${where}: ${m.text()}`); } });
      for (const s of screens) {
        where = `${s.name} ${device}-${theme}`;
        const sep = s.hash.includes("?") ? "&" : "?";
        await page.goto(`${base}${s.hash}${sep}d=${device}&t=${theme}&shot=1`);
        await page.reload(); // fresh render with the device/theme applied
        await page.waitForTimeout(/just|rm=1/.test(s.hash) ? 2200 : wait);
        const file = path.join(outDir, `${s.name}-${device}-${theme}.png`);
        await page.screenshot({ path: file, fullPage: s.hash.includes("full=1") });
        const overflow = await page.evaluate(() => {
          const f = document.getElementById("frame");
          const sc = f.querySelector(".scroll") || f.querySelector(".ex-body");
          return Math.max(f.scrollWidth - f.clientWidth, sc ? sc.scrollWidth - sc.clientWidth : 0);
        });
        if (overflow > 0) problems++;
        console.log(`${file}${overflow > 0 ? ` · HORIZONTAL OVERFLOW ${overflow}px` : ""}`);
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
}
console.log(problems ? `${problems} problem(s)` : "mockup-shots: OK");
process.exit(problems ? 1 : 0);
