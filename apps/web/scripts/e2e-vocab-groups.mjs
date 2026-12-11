// Click-through test of the word-group screens (groups tab, roots tab, root overview, a group session, review, road link)
// against a running web app (default http://localhost:3099) and local Supabase with the word groups seeded.
// Usage: node apps/web/scripts/e2e-vocab-groups.mjs [--shots dir]   VW=390 VH=844 for a phone-sized run, DARK=1 for dark mode
import { admin, base, checkCount, createLearner, env, login, noOverflowHere, ok, openBrowser, PASSWORD, visible } from "./e2e-kit.mjs";

const learner = await createLearner("e2e-vocab-groups");
const { browser, page, errors, shot } = await openBrowser();

async function truth(slug) {
  const { data: group } = await admin.from("word_groups").select("*").eq("slug", slug).single();
  const { data: words } = await admin.from("words").select("id, lemma, entry").in("id", group.word_ids);
  const byId = new Map(words.map((w) => [w.id, w]));
  return { group, words: group.word_ids.map((id) => byId.get(id)) };
}

async function stepKind() {
  const id = await page
    .locator('[data-testid^="group-step-"]')
    .first()
    .getAttribute("data-testid", { timeout: 5000 })
    .catch(() => null);
  return id?.replace("group-step-", "") ?? null;
}

async function playGroup(slug, { shots = false } = {}) {
  const { group, words } = await truth(slug);
  const ex = group.exercises;
  const seen = [];
  const step = () => page.locator('[data-testid^="group-step-"]').first();
  const next = () => step().getByRole("button", { name: /^(Tiếp|Bắt đầu)$/ });
  for (let guard = 0; guard < 60; guard++) {
    const kind = await stepKind();
    if (!kind) continue;
    if (seen.at(-1) !== kind) seen.push(kind);
    if (kind === "done") break;
    if (shots && ["hook", "passage", "card", "match", "fill"].includes(kind)) await shot(`vocab-group-${kind}`);
    if (kind === "passage") {
      await step().getByTestId("passage-text").getByRole("button").first().click();
      ok(await visible(page.getByRole("dialog")), "passage word opens the entry dialog");
      await page.getByRole("dialog").getByRole("button", { name: "Đóng" }).first().click();
      await step().getByRole("button", { name: "Xem bản dịch" }).click();
      await next().click();
    } else if (kind === "match") {
      for (const w of words) {
        await step().getByRole("button", { name: w.lemma, exact: true }).click();
        await step().getByRole("button", { name: w.entry.senses[0].definition_en, exact: true }).click();
      }
      ok(await visible(step().getByText("Đã nối đủ")), "match completes");
      await next().click();
    } else if (["fill", "coll", "form", "recall"].includes(kind)) {
      const right = ex[kind].options[ex[kind].answer].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      await step()
        .getByRole("button", { name: new RegExp(`^(\\d\\s*)?${right}$`) })
        .click();
      ok(await visible(step().getByText("Đúng rồi")), `${kind}: right answer accepted`);
      await next().click();
    } else if (kind === "listen") {
      const box = step().getByLabel("Gõ từ bạn nghe được");
      await box.fill("zzzz");
      await step().getByRole("button", { name: "Kiểm tra" }).click();
      ok(await visible(step().getByText(/Gợi ý: bắt đầu bằng/)), "listen: first wrong answer gives a hint");
      ok(
        (await step()
          .getByText(/Đáp án:/)
          .count()) === 0 && (await box.isEditable()),
        "listen: answer hidden, box still editable",
      );
      await box.fill(ex.listen.answer);
      await step().getByRole("button", { name: "Thử lại" }).click();
      ok(await visible(step().getByText("Đúng rồi")), "listen: typed answer accepted");
      await next().click();
    } else if (kind === "write") {
      await step().getByLabel("Câu của bạn").fill("This sentence has no group word.");
      await step().getByRole("button", { name: "Kiểm tra" }).click();
      ok(await visible(step().getByText(/ít nhất 2 từ của nhóm/)), "write: needs 2 group words");
      await step().getByRole("button", { name: "Bỏ qua" }).click();
    } else {
      await next().click();
    }
  }
  ok(["hook", "passage", "card", "match"].every((k) => seen.includes(k)) && seen.at(-1) === "done", `session steps: ${seen.join(" › ")}`);
}

async function answerReviewCards() {
  let sawContext = false;
  const nextButton = page.getByRole("button", { name: "Tiếp · Enter" });
  for (let i = 0; i < 40; i++) {
    if (await page.getByRole("heading", { name: "Hoàn thành" }).count()) break;
    if (await page.getByTestId("context-sentence").count()) sawContext = true;
    if ((await page.getByTestId("context-sentence").count()) || (await page.locator("main kbd").count())) await page.keyboard.press("1");
    else if (await page.getByLabel("Gõ từ").count()) await page.getByRole("button", { name: "Mình không biết" }).click();
    else if (await page.getByRole("button", { name: "Lật" }).count()) {
      await page.getByRole("button", { name: "Lật" }).click();
      await page.getByRole("button", { name: /^Nhớ/ }).click();
    } else if (await page.getByLabel("Câu của bạn").count()) await page.getByRole("button", { name: "Bỏ qua" }).click();
    else {
      await page.waitForTimeout(150);
      continue;
    }
    await nextButton.waitFor();
    await nextButton.click();
  }
  return sawContext;
}

try {
  await login(page, learner.email);

  await page.goto(`${base}/ielts/vocab?tab=groups`);
  ok(await visible(page.getByTestId("today-block")), "today block");
  ok(await visible(page.getByTestId("today-block").getByText(/0\/\d việc/)), "no task done at the start");
  ok((await page.getByTestId("list-card").count()) > 0, "groups are listed");
  await shot("vocab-groups");
  await noOverflowHere(page, "groups tab");

  await page.goto(`${base}/ielts/vocab?tab=roots`);
  ok((await page.getByTestId("list-card").count()) > 0, "roots are listed");
  await page.getByTestId("list-card").first().getByRole("link").first().click();
  await page.waitForURL(/\/ielts\/vocab\/root\//);
  ok(await visible(page.getByTestId("root-hero")), "root overview hero");
  ok((await page.getByTestId("root-table").locator("li").count()) > 3, "root overview lists its words");
  await shot("vocab-root");
  await noOverflowHere(page, "root overview");
  await page.getByTestId("root-table").getByRole("link").first().click();
  await page.waitForURL(/\/ielts\/vocab\/word\//);
  ok(await visible(page.getByRole("heading").first()), "a root word opens its entry");
  await noOverflowHere(page, "word entry");

  await page.goto(`${base}/ielts/vocab?tab=groups`);
  await page.getByTestId("today-block").getByRole("link", { name: "Bắt đầu học" }).click();
  await page.waitForURL(/\/ielts\/vocab\/group\//);
  const firstSlug = new URL(page.url()).pathname.split("/").pop();
  ok((await stepKind()) === "hook", "a group starts with the hook step");
  await noOverflowHere(page, "hook step");
  await playGroup(firstSlug, { shots: true });
  ok(await visible(page.getByText("+25 XP")), "group gives +25 XP");
  ok(await visible(page.getByText("Đúng lần đầu")), "the summary shows the first-try score");
  ok(await visible(page.getByRole("link", { name: "Học nhóm tiếp theo" })), "next group offered");
  await shot("vocab-group-done");

  await page.goto(`${base}/ielts/vocab?tab=groups`);
  ok(await visible(page.getByTestId("today-block").getByText(/1\/\d việc/)), "today block counts the finished group");
  await page.goto(`${base}/ielts/vocab?tab=mine`);
  ok(await visible(page.getByText("Nhóm từ").first()), "my words shows the group source");
  await page.goto(`${base}/ielts/vocab?tab=review`);
  ok(await visible(page.getByTestId("review-card")), "review tab");
  await noOverflowHere(page, "review tab");

  await admin
    .from("srs_cards")
    .update({ due: new Date(Date.now() - 60000).toISOString() })
    .eq("user_id", learner.userId);
  await page.goto(`${base}/ielts/vocab/review?kind=review`);
  ok(await answerReviewCards(), "recognition cards show the word in a context sentence");
  ok(await visible(page.getByRole("heading", { name: "Hoàn thành" })), "review reaches the summary");

  const anon = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email: learner.email, password: PASSWORD }),
  }).then((r) => r.json());
  const headers = { Authorization: `Bearer ${anon.access_token}` };
  await fetch(`${base}/api/v1/ielts/road/skip-diagnostic`, { method: "POST", headers });
  const road = await (await fetch(`${base}/api/v1/ielts/road`, { headers })).json();
  const item = road.current.steps[0].items.find((i) => i.kind === "vocab_new" || i.kind === "vocab_review");
  ok(Boolean(item) && item.href.includes("from=road&node="), "road step 1 links a vocab item with its node");
  await page.goto(`${base}${item.href.replace("kind=review", "kind=new")}`);
  await page.waitForURL(/\/ielts\/vocab\/group\/.*from=road&node=/);
  ok(await visible(page.getByText("Lộ trình").first()), "the session opened from the road exits to the road");
  await playGroup(new URL(page.url()).pathname.split("/").pop());
  ok(await visible(page.getByTestId("road-finish")), "road finish shows after the group");
  ok(await visible(page.getByTestId("road-back")), "back to the road button");

  ok(errors.length === 0, `no page errors (${errors.join("; ")})`);
  console.log(`vocab groups e2e ALL OK ${checkCount()}`);
} catch (e) {
  console.error(`at ${page.url()}`);
  if (process.env.E2E_DUMP)
    console.error(
      (
        await page
          .locator("body")
          .innerText()
          .catch(() => "")
      ).slice(0, 3000),
    );
  throw e;
} finally {
  await browser.close();
  await learner.remove();
}
