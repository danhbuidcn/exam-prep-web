// Speed round 2: the browser bundle ships only vi text and loads en as its own chunk (packages/i18n/src/client.ts + LocaleGate).
// Checks on a production server: vi pages never download the en chunk; en pages hydrate with English text (server HTML kept,
// no hydration error), and stay English after a client-side tab change.
// Usage: node tools/locale-split-e2e.mjs [--base http://localhost:3056]   (env: export apps/web/.env.local)
import { startRun } from "./browser-e2e-kit.mjs";

const run = startRun({ name: "locale-split", out: "/tmp/locale-split", base: "http://localhost:3056" });
const pages = ["/ielts/plan/today", "/ielts/plan", "/ielts/practice", "/ielts/me", "/ielts/vocab", "/ielts/grammar", "/settings"];
const EN_ONLY = /\bToday\b/;
const VI_ONLY = /Hôm nay/;
const RAW_KEY = /\b(?:day|tier|pace|road|plan|nav|common|stats|vocab|grammar|settings|me)\.[a-z][A-Za-z]+\b/;

async function rawKeys(page) {
  const text = await page.locator("main").innerText();
  return text.match(RAW_KEY)?.[0] ?? null;
}

async function visit(page, url) {
  await page.goto(`${run.base}${url}`);
  await run.hydrated(page, "a[href]");
  return page.locator("nav").last().innerText();
}

try {
  await run.createUser("Locale Tester");
  await run.launch();

  const vi = await run.open("mobile", "light");
  const enRequests = [];
  vi.page.on("response", async (r) => {
    if (r.url().includes("/_next/static/chunks/") && (await r.text().catch(() => "")).includes('"Start learning"'))
      enRequests.push(r.url());
  });
  for (const url of pages) {
    run.ok(VI_ONLY.test(await visit(vi.page, url)), `vi ${url}: tab bar in Vietnamese`);
    const raw = await rawKeys(vi.page);
    run.ok(!raw, `vi ${url}: no raw message key on screen${raw ? ` (${raw})` : ""}`);
  }
  run.ok(enRequests.length === 0, `vi: en text never downloaded (${enRequests.length} chunk(s))`);
  await vi.context.close();

  await run.patchProfile("user_settings", { locale: "en" });
  const en = await run.open("mobile", "light");
  for (const url of pages) {
    const nav = await visit(en.page, url);
    run.ok(EN_ONLY.test(nav) && !VI_ONLY.test(nav), `en ${url}: tab bar in English after hydration`);
    const raw = await rawKeys(en.page);
    run.ok(!raw, `en ${url}: no raw message key on screen${raw ? ` (${raw})` : ""}`);
  }
  await en.page.goto(`${run.base}/ielts/plan/today`);
  await run.hydrated(en.page, "a[href]");
  await en.page.locator("nav").last().getByText("Practice").click();
  await en.page.waitForURL("**/ielts/practice");
  await run.hydrated(en.page, "a[href]");
  run.ok(!VI_ONLY.test(await en.page.locator("main").innerText()), "en: practice page after client navigation has no Vietnamese");
  await en.context.close();
} catch (error) {
  await run.finish(error);
}
await run.finish();
