// Unified page shell check for the mockup (docs/specs/design/demo): opens every route in EP.screens at 1920 / 1440 / 768 / 390 × light / dark.
// Compares: font-family + background token on body and content area; page-title left/right margin across screens in the app frame;
// empty side strips next to grid content; horizontal overflow. Prints a table of deviating screens; exit 1 if any.
// playwright-core is resolved from the repo, or from $PW_CORE.
// Usage: node tools/check-shell.mjs [--module id] [--match text] [--only wide|desktop|tablet|mobile] [--theme light|dark]
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const pw = (() => {
  for (const id of [process.env.PW_CORE, "playwright-core"].filter(Boolean)) { try { return require(id); } catch { /* next */ } }
  console.error("playwright-core not found: set PW_CORE=/path/to/node_modules/playwright-core");
  process.exit(2);
})();
const args = process.argv.slice(2);
const flag = (k, d = null) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const onlyModule = flag("--module"), onlyDevice = flag("--only"), onlyTheme = flag("--theme"), match = flag("--match");
const base = pathToFileURL(path.resolve(flag("--demo", "docs/specs/design/demo"), "index.html")).href;
const devices = { wide: [1920, 1080], desktop: [1440, 900], tablet: [768, 1024], mobile: [390, 844] };

// Runs in the page: facts about the rendered screen.
const measure = () => {
  const frame = document.getElementById("frame");
  const cs = (el) => getComputedStyle(el);
  const fr = frame.getBoundingClientRect();
  const sc = frame.querySelector(".scroll");
  const page = sc && ([...sc.children].find((c) => c.matches(".page, [class*='-page']")) || [...sc.children].find((c) => c.getBoundingClientRect().width > 2 && !c.matches(".gtabs, .subhead")));
  const h1 = frame.querySelector(".scroll h1, .exf h1");
  const exin = frame.querySelector(".ex-in");
  const out = { full: !sc, fontBody: cs(document.body).fontFamily, fontFrame: cs(frame).fontFamily };
  out.bgFrame = cs(frame).backgroundColor;
  out.bgArea = sc ? cs(sc).backgroundColor : cs(frame.querySelector(".exf") || frame).backgroundColor;
  out.bgToken = (() => { const t = document.createElement("i"); t.style.background = "var(--background)"; frame.appendChild(t); const c = cs(t).backgroundColor; t.remove(); return c; })();
  out.fontPage = page ? cs(page).fontFamily : out.fontFrame;
  out.sizePage = page ? cs(page).fontSize : cs(frame).fontSize;
  out.isPage = !!(page && page.classList.contains("page"));
  if (sc && page) {
    const a = sc.getBoundingClientRect(), p = page.getBoundingClientRect();
    out.padL = Math.round(p.left + parseFloat(cs(page).paddingLeft) - a.left); out.padR = Math.round(a.right - sc.clientLeft - p.right + 0);
    out.areaW = Math.round(a.width);
    out.gutterL = Math.round(p.left - a.left); out.gutterR = Math.round(a.right - p.right);
  }
  if (h1 && sc && sc.contains(h1) && h1.getBoundingClientRect().width > 2) {
    const a = sc.getBoundingClientRect(), r = h1.getBoundingClientRect();
    out.h1Left = Math.round(r.left - a.left); out.h1Size = cs(h1).fontSize; out.h1Weight = cs(h1).fontWeight; out.h1Font = cs(h1).fontFamily;
  }
  if (exin) { const b = frame.querySelector(".ex-body").getBoundingClientRect(), r = exin.getBoundingClientRect(); out.exLeft = Math.round(r.left - b.left); out.exRight = Math.round(b.right - r.right); }
  out.overflow = Math.max(frame.scrollWidth - frame.clientWidth, sc ? sc.scrollWidth - sc.clientWidth : 0);
  out.gridy = !!(page && page.querySelector(":scope [class*='grid'], :scope [style*='grid-template']"));
  return out;
};

const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
const bad = [];
let total = 0;
try {
  const probe = await browser.newPage();
  await probe.goto(`${base}#/ielts/plan?shot=1`);
  await probe.waitForFunction(() => window.EP && EP.modules.length);
  let screens = await probe.evaluate(() => EP.screens());
  await probe.close();
  if (onlyModule) screens = screens.filter((s) => s.module === onlyModule);
  if (match) screens = screens.filter((s) => (s.label + s.hash).includes(match));
  console.log(`${screens.length} screens`);
  const rows = []; // {key, screen, dev, theme, m}
  for (const [dev, [width, height]] of Object.entries(devices)) {
    if (onlyDevice && onlyDevice !== dev) continue;
    for (const theme of ["light", "dark"]) {
      if (onlyTheme && onlyTheme !== theme) continue;
      const ctx = await browser.newContext({ viewport: { width, height } });
      const page = await ctx.newPage();
      for (const s of screens) {
        const d = dev === "wide" ? "wide" : dev;
        const sep = s.hash.includes("?") ? "&" : "?";
        await page.goto(`${base}${s.hash}${sep}d=${d}&t=${theme}&shot=1`);
        await page.reload();
        await page.waitForTimeout(/just|rm=1/.test(s.hash) ? 1500 : 150);
        rows.push({ screen: `${s.module}:${s.label}`, hash: s.hash, dev, theme, m: await page.evaluate(measure) });
      }
      await ctx.close();
    }
  }
  const gutterOf = { wide: 32, desktop: 32, tablet: 24, mobile: 16 };
  const flag = (r, why) => { bad.push(`${r.dev}/${r.theme}  ${r.screen}  → ${why}`); };
  for (const r of rows) {
    total++;
    const m = r.m;
    if (!/Be Vietnam Pro/.test(m.fontBody) || m.fontFrame !== m.fontBody) flag(r, `font body/frame: ${m.fontFrame}`);
    if (m.fontPage !== m.fontBody) flag(r, `font page: ${m.fontPage}`);
    if (m.bgArea !== m.bgToken && m.bgArea !== "rgba(0, 0, 0, 0)") flag(r, `background area ${m.bgArea} ≠ token ${m.bgToken}`);
    if (m.bgFrame !== m.bgToken) flag(r, `background frame ${m.bgFrame} ≠ token ${m.bgToken}`);
    if (m.overflow > 0) flag(r, `horizontal overflow ${m.overflow}px`);
    if (m.h1Left != null && m.padL != null) {
      if (m.h1Size !== "24px" && r.dev !== "mobile" && r.dev !== "tablet") flag(r, `h1 size ${m.h1Size}`);
    }
  }
  // Same page-title left edge and strip width across all in-app screens of one viewport/theme.
  for (const dev of Object.keys(devices)) for (const theme of ["light", "dark"]) {
    const set = rows.filter((r) => r.dev === dev && r.theme === theme && r.m.padL != null && r.m.isPage);
    if (!set.length) continue;
    const counts = {}; set.forEach((r) => { counts[r.m.padL] = (counts[r.m.padL] || 0) + 1; });
    const common = Number(Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]);
    for (const r of set) {
      if (r.m.padL !== common) flag(r, `page left edge ${r.m.padL}px ≠ common ${common}px`);
      const limit = gutterOf[dev] + 8;
      if (dev === "wide" || dev === "desktop") {
        // no big empty strips: area must be filled up to the shared max
        const strip = Math.min(r.m.gutterL, r.m.gutterR);
        if (strip > limit) flag(r, `empty side strip ${strip}px > ${limit}px`);
      }
    }
  }
} finally { await browser.close(); }
if (bad.length) { console.log(`${bad.length} deviation(s) in ${total} screen renders:`); [...new Set(bad)].forEach((b) => console.log(b)); }
console.log(bad.length ? `check-shell: ${bad.length} problem(s)` : "check-shell: OK");
process.exit(bad.length ? 1 : 0);
