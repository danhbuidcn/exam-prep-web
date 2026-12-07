// Q36e: Vocabulary has its own Roots tab and no empty "nothing due" task; the tutor is a centred column with a
// narrow/expand switch and renders Markdown. Usage: BASE_URL=http://localhost:3002 node apps/web/scripts/e2e-roots-tutor.mjs [--shots dir]
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(path.join(here, "../.env.local"), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const base = process.env.BASE_URL ?? "http://localhost:3099";
const shotsDir = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : null;
if (shotsDir) mkdirSync(shotsDir, { recursive: true });
const suffix = process.env.THEME === "dark" ? "-dark" : "";
let checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) throw new Error(`FAIL: ${msg}`); };
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = `roots-${Date.now()}@example.com`;
const { data: created, error } = await admin.auth.admin.createUser({ email, password: "test-password-123", email_confirm: true });
if (error) throw error;
await admin.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("user_id", created.user.id);
const userId = created.user.id;
if (suffix) await admin.from("user_settings").update({ theme: "dark" }).eq("user_id", userId);
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: suffix ? "dark" : "light" });
  const page = await context.newPage();
  page.setDefaultNavigationTimeout(120000);
  await page.goto(`${base}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', "test-password-123");
  await page.click('button[type="submit"]');
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });

  // Vocabulary: Today lists no empty task; Roots is a tab of its own.
  await page.goto(`${base}/ielts/vocab`);
  await page.getByTestId("today-block").waitFor({ timeout: 60000 });
  ok((await page.getByText("Chưa có từ đến hạn").count()) === 0, "no 'nothing due' task in Today");
  ok(await page.getByText("0/1 việc").count() === 1, "Today counts only real tasks (0/1)");
  const tab = page.getByRole("link", { name: "Gốc từ", exact: true });
  ok((await tab.count()) === 1, "Roots tab link");
  await tab.click();
  await page.waitForURL(/tab=roots/);
  await page.getByTestId("list-card").first().waitFor({ timeout: 30000 });
  const kinds = await page.getByTestId("list-card").evaluateAll((els) => els.map((e) => e.textContent ?? ""));
  ok(kinds.length > 0 && kinds.every((k) => k.includes("Gốc từ")), `Roots tab lists root cards only (${kinds.length})`);
  ok((await page.getByRole("button", { name: /Loại/ }).count()) === 0, "no type filter on the Roots tab");
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, `vocab-roots-1440${suffix}.png`) });
  await page.goto(`${base}/ielts/vocab`);
  await page.getByRole("link", { name: "Gốc từ", exact: true }).waitFor({ timeout: 30000 }); // the page streams after `load`
  ok((await page.getByRole("link", { name: "Gốc từ", exact: true }).count()) === 1, "Roots tab link on groups tab");

  // Tutor: seeded conversation with Markdown + a lessons card.
  const reply = 'Dùng **since** với mốc thời gian:\n\n> *"She has lived here since 2010."*\n\n- Hiện tại hoàn thành\n- Mốc thời gian\n<meta>{"actions":["lessons"],"suggest":["Cho mình thêm ví dụ"]}</meta>';
  await page.addInitScript(([key, text]) => {
    if (!location.pathname.startsWith("/ielts/tutor") || sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem(key, JSON.stringify([{ id: "u1", role: "user", text: "since khác for thế nào?" }, { id: "m1", role: "model", text }]));
  }, [`s6.tutor.v1.${userId}`, reply]);
  await page.goto(`${base}/ielts/tutor`);
  const chat = page.getByTestId("tutor-chat");
  await chat.waitFor({ timeout: 60000 });
  const width = async () => Math.round((await chat.boundingBox()).width);
  const narrow = await width();
  ok(narrow <= 880, `chat column is at most 880px wide (${narrow})`);
  const msg = page.getByRole("log");
  await msg.locator("blockquote").first().waitFor({ timeout: 30000 });
  ok((await msg.locator("blockquote em").count()) === 1, "quote with italic is rendered");
  ok((await msg.locator("strong", { hasText: "since" }).count()) === 1, "bold is rendered");
  ok((await msg.locator("ul li").count()) === 2, "list is rendered");
  const text = await msg.innerText();
  ok(!text.includes("*") && !text.includes("> ") && !text.includes("<meta>"), "no raw Markdown marks");
  ok((await msg.getByText("Bài học theo dạng đề IELTS").count()) === 1, "lessons card names what it opens");
  const bubble = await page.locator('[role="log"] > div').first().locator("div").first().boundingBox();
  ok(bubble.x + bubble.width <= (await chat.boundingBox()).x + narrow, "user bubble stays inside the column");
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, `tutor-1440${suffix}.png`) });

  await page.getByRole("button", { name: "Phóng to khung chat" }).click();
  const wide = await width();
  ok(wide > narrow + 100, `expand widens the chat (${narrow} → ${wide})`);
  await page.reload();
  await chat.waitFor();
  await page.waitForFunction(() => document.querySelector('[data-testid="tutor-chat"]')?.getAttribute("data-wide") === "true");
  ok(true, "expanded choice survives reload");
  await page.getByRole("button", { name: "Thu gọn khung chat" }).click();
  ok((await width()) === narrow, "narrow restores the column");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await chat.waitFor();
  ok((await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)), "no side scroll at 390px");
  ok((await page.getByRole("button", { name: /khung chat/ }).count()) === 0, "no expand switch on a phone");
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, `tutor-390${suffix}.png`) });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.reload();
  await chat.waitFor();
  ok((await width()) <= 880, "still a centred column at 1920px");
  if (shotsDir) await page.screenshot({ path: path.join(shotsDir, `tutor-1920${suffix}.png`) });
  console.log(`e2e-roots-tutor OK (${checks} checks)`);
} finally {
  await browser.close();
  await admin.auth.admin.deleteUser(created.user.id);
}
