// UX sweep audit of the mockup (docs/specs/design/demo): per screen × 390 / 768 / 1440, finds what check-shell does not:
// scrollbars inside textareas, large gaps between blocks, a content column much narrower than its area (desktop),
// empty boxes (card with no visible content), unlabeled buttons. Prints one line per finding; exit 1 if any.
// Usage: node tools/ux-audit.mjs [--module id] [--match text] [--only mobile|tablet|desktop] [--theme light|dark] [--out report.txt]
import { writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const require = createRequire(import.meta.url);
const pw = (() => { for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) { try { return require(id); } catch { /* next */ } } console.error("playwright-core not found"); process.exit(2); })();
const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const onlyModule = flag("--module"), match = flag("--match"), onlyDevice = flag("--only"), theme = flag("--theme", "light"), out = flag("--out");
const base = pathToFileURL(path.resolve("docs/specs/design/demo/index.html")).href;
const devices = { mobile: [390, 844], tablet: [768, 1024], desktop: [1440, 900] };

const measure = () => {
  const sc = document.querySelector("#frame .scroll");
  const root = sc || document.querySelector("#frame");
  const res = [];
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 2 && r.height > 2 && s.visibility !== "hidden" && s.display !== "none"; };
  for (const el of root.querySelectorAll("textarea, input:not([type=checkbox]):not([type=radio]):not([type=range]), select")) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el);
    if (el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(s.overflowY) && el.tagName === "TEXTAREA") res.push(`input-scroll: textarea ${el.className || el.name || ""} (${el.clientHeight}px of ${el.scrollHeight}px)`);
    if (el.tagName === "INPUT" && el.scrollWidth > el.clientWidth + 2 && el.type === "text" && el.value.length < 30) res.push(`input-clipped: ${el.className || el.name}`);
  }
  const page = sc && ([...sc.children].find((c) => c.matches(".page, [class*='-page']")) || [...sc.children].find((c) => c.getBoundingClientRect().width > 2 && !c.matches(".gtabs, .subhead")));
  if (page) {
    const kids = [...page.children].filter(vis);
    for (let i = 1; i < kids.length; i++) {
      const gap = kids[i].getBoundingClientRect().top - kids[i - 1].getBoundingClientRect().bottom;
      if (gap > 72 && !kids[i].matches("footer, .sticky")) res.push(`gap: ${Math.round(gap)}px between <${kids[i - 1].tagName.toLowerCase()}.${kids[i - 1].className.toString().slice(0, 24)}> and <${kids[i].tagName.toLowerCase()}.${kids[i].className.toString().slice(0, 24)}>`);
    }
    const r = page.getBoundingClientRect(), a = sc.getBoundingClientRect();
    const w = innerWidth;
    if (w >= 1200 && r.width < 560 && !sc.querySelector(".empty, [class*='center']")) res.push(`narrow-column: page ${Math.round(r.width)}px in ${Math.round(a.width)}px area`);
  }
  for (const el of root.querySelectorAll("button, a[role=button], [role=button]")) {
    if (!vis(el)) continue;
    if (!(el.textContent || "").trim() && !el.getAttribute("aria-label") && !el.getAttribute("title") && !el.querySelector("img[alt]")) res.push(`unlabeled-button: ${el.className.toString().slice(0, 40)}`);
  }
  for (const el of root.querySelectorAll(".card, [class*='card']")) {
    if (!vis(el) || /[?&](state=loading|load=1)/.test(location.hash)) continue; // skeletons are empty by design
    if (!el.textContent.trim() && !el.querySelector("img, svg, canvas, input, textarea, video, audio")) res.push(`empty-box: ${el.className.toString().slice(0, 40)}`);
  }
  return [...new Set(res)];
};

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const lines = [];
try {
  const probe = await browser.newPage();
  await probe.goto(`${base}#/ielts/plan?shot=1`);
  await probe.waitForFunction(() => window.EP && EP.modules.length);
  let screens = await probe.evaluate(() => EP.screens());
  await probe.close();
  if (onlyModule) screens = screens.filter((s) => s.module === onlyModule);
  if (match) screens = screens.filter((s) => (s.label + s.hash).includes(match));
  for (const [dev, [width, height]] of Object.entries(devices)) {
    if (onlyDevice && onlyDevice !== dev) continue;
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    for (const s of screens) {
      const sep = s.hash.includes("?") ? "&" : "?";
      await page.goto(`${base}${s.hash}${sep}d=${dev}&t=${theme}&shot=1`);
      await page.reload();
      await page.waitForTimeout(/just|rm=1/.test(s.hash) ? 1500 : 150);
      for (const f of await page.evaluate(measure)) lines.push(`${dev}  ${s.module}:${s.label}  ${s.hash}  → ${f}`);
    }
    await ctx.close();
  }
} finally { await browser.close(); }
console.log(lines.join("\n")); console.log(lines.length ? `ux-audit: ${lines.length} finding(s)` : "ux-audit: OK");
if (out) writeFileSync(out, lines.join("\n") + "\n");
process.exit(lines.length ? 1 : 0);
