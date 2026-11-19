// Screenshots of a clickable design demo (docs/specs/sprint-N/design/demo) at 390 / 768 / 1440 × light / dark.
// Uses playwright-core + local Chrome (same setup as apps/web/scripts). Prints page errors and horizontal overflow.
// Usage: node tools/demo-shots.mjs <demoDir> <outDir> <prefix> name=#/route?query [name=#/route ...] [--only mobile] [--wait 300]
import { mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const flag = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const only = flag("--only");
const wait = Number(flag("--wait") ?? 400);
const rest = args.filter((a, i) => !a.startsWith("--") && !["--only", "--wait"].includes(args[i - 1]));
const [demoDir, outDir, prefix, ...shots] = rest;
mkdirSync(outDir, { recursive: true });
const base = pathToFileURL(path.resolve(demoDir, "index.html")).href;
const devices = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };

const browser = await chromium.launch({ channel: "chrome", headless: true });
let problems = 0;
try {
  for (const [device, [width, height]] of Object.entries(devices)) {
    if (only && only !== device) continue;
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "no-preference" });
      const page = await context.newPage();
      page.on("pageerror", (e) => { problems++; console.log(`pageerror ${device}-${theme}: ${e.message}`); });
      for (const shot of shots) {
        const [name, hash] = [shot.slice(0, shot.indexOf("=")), shot.slice(shot.indexOf("=") + 1)];
        const sep = hash.includes("?") ? "&" : "?";
        await page.goto(`${base}${hash}${sep}d=${device}&t=${theme}&shot=1`);
        await page.reload(); // fresh render with the device/theme applied
        await page.waitForTimeout(name.includes("just") ? 2200 : wait);
        const file = path.join(outDir, `${prefix}${name}-${device}-${theme}.png`);
        await page.screenshot({ path: file, fullPage: hash.includes("full=1") });
        const overflow = await page.evaluate(() => {
          const f = document.getElementById("frame");
          const sc = f.querySelector(".scroll") || f.querySelector(".rtk-body");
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
process.exit(problems ? 1 : 0);
