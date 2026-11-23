// Touch-target audit of the whole mockup at 390 px: lists visible buttons/links/inputs smaller than 44 px (height) per screen.
// Usage: node tools/mockup-audit.mjs [--out report.json] [--min 44] [--module id]. Uses playwright-core (or $PW_CORE). One browser, no parallel runs.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const require = createRequire(import.meta.url);
const pw = (() => { for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) { try { return require(id); } catch { /* next */ } } console.error("playwright-core not found"); process.exit(2); })();
const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const min = Number(flag("--min", 44)), onlyModule = flag("--module"), out = flag("--out");
const base = pathToFileURL(path.resolve("docs/specs/design/demo/index.html")).href;
const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
await page.goto(`${base}#/ielts/plan?shot=1`);
await page.waitForFunction(() => window.EP && EP.modules.length);
let screens = await page.evaluate(() => EP.screens());
if (onlyModule) screens = screens.filter((s) => s.module === onlyModule);
const report = [];
for (const s of screens) {
  await page.goto(`${base}${s.hash}${s.hash.includes("?") ? "&" : "?"}d=mobile&t=light&shot=1`);
  await page.reload(); await page.waitForTimeout(/just|rm=1/.test(s.hash) ? 1800 : 250);
  const small = await page.evaluate((m) => {
    const fr = document.getElementById("frame"), res = [];
    fr.querySelectorAll("button, a[href], [data-act], input:not([type=hidden]), select, textarea, [role=button]").forEach((el) => {
      const r = el.getBoundingClientRect(), st = getComputedStyle(el);
      if (r.width === 0 || r.height === 0 || st.visibility === "hidden" || st.display === "none") return;
      if (el.closest("[hidden], .tool")) return;
      if (r.height < m || r.width < m) res.push(`${el.tagName.toLowerCase()}${el.dataset.act ? `[${el.dataset.act}]` : ""} "${(el.innerText || el.getAttribute("aria-label") || el.placeholder || "").trim().slice(0, 24)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
    });
    return res;
  }, min);
  if (small.length) report.push({ module: s.module, label: s.label, hash: s.hash, small });
}
await browser.close();
const total = report.reduce((a, r) => a + r.small.length, 0);
const kinds = {};
report.forEach((r) => r.small.forEach((x) => { const k = x.split(" ")[0]; kinds[k] = (kinds[k] || 0) + 1; }));
console.log(`${screens.length} screens, ${report.length} with targets < ${min} px, ${total} targets`, kinds);
if (out) writeFileSync(out, JSON.stringify(report, null, 1));
else report.slice(0, 40).forEach((r) => console.log(`${r.module} · ${r.label}: ${r.small.slice(0, 4).join("; ")}`));
