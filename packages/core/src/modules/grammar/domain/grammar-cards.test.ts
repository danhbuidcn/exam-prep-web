import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildGrammarCards, cardMinutes, MAX_LESSON_CARD_MINUTES, type Card } from "./grammar-cards";

const root = path.resolve(__dirname, "../../../../../../content/seed/grammar");
type Row = { slug: string; name_vi: string; name_en: string; focus: string; content_vi: string; content_en: string };
const lessons = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) => readdirSync(path.join(root, d.name)).map((f) => path.join(root, d.name, f)))
  .flatMap((file) => (JSON.parse(readFileSync(file, "utf8")).lessons as Row[]).map((l) => ({ ...l, file: path.relative(root, file) })));

const sample = `## A. Thói quen
Dùng hiện tại đơn cho việc lặp lại. Mỗi ngày, mỗi tuần.
IELTS Speaking: *I usually go to the gym.*

| Vị trí | Ví dụ |
|---|---|
| trước động từ | I often cook. |

**Không nói:** ✗ I go always. → ✓ I always go.
**Vì sao:** Trạng từ đứng trước động từ thường.

## B. Sự thật
Dùng cho điều luôn đúng.

**Không nói:** ✗ Water is boiling at 100°C. → ✓ Water boils at 100°C.
**Vì sao:** Sự thật dùng hiện tại đơn.

**Mẹo lấy band:** Câu nhận định chung dùng hiện tại đơn.`;

describe("buildGrammarCards", () => {
  const cards = buildGrammarCards({ name: "Habits", focus: "Nói thói quen.", content: sample });
  const kinds = (list: Card[]) => list.map((c) => c.kind);

  it("makes teach → mistake → check per section, then tip, recap and explain", () => {
    expect(kinds(cards)).toEqual(["intro", "teach", "mistake", "check", "teach", "mistake", "check", "tip", "recap", "explain"]);
  });

  it("reads the lead, the example and the table of a section", () => {
    const teach = cards[1];
    if (teach.kind !== "teach") throw new Error("teach expected");
    expect(teach.title).toBe("Thói quen");
    expect(teach.say).toBe("Dùng hiện tại đơn cho việc lặp lại. Mỗi ngày, mỗi tuần.");
    expect(teach.example).toBe("I usually go to the gym.");
    expect(teach.rows).toEqual([["trước động từ", "I often cook."]]);
  });

  it("puts the right sentence in a different place on the next check", () => {
    const [a, b] = cards.filter((c): c is Extract<Card, { kind: "check" }> => c.kind === "check");
    expect(a.options[a.answer]).toBe("I always go.");
    expect(b.options[b.answer]).toBe("Water boils at 100°C.");
    expect(a.answer).not.toBe(b.answer);
    expect(a.why).toBe("Trạng từ đứng trước động từ thường.");
  });

  it("recaps with at most 3 points", () => {
    const recap = cards.find((c) => c.kind === "recap");
    expect(recap && recap.kind === "recap" && recap.points).toEqual([
      "Trạng từ đứng trước động từ thường.",
      "Sự thật dùng hiện tại đơn.",
      "Câu nhận định chung dùng hiện tại đơn.",
    ]);
  });
});

describe("every grammar lesson as cards (content check)", () => {
  it("has lessons to check", () => expect(lessons.length).toBeGreaterThanOrEqual(70));

  for (const lang of ["vi", "en"] as const) {
    it(`${lang}: no empty card, an example on every teach card, a real wrong/right pair, at most ${MAX_LESSON_CARD_MINUTES} minutes`, () => {
      const problems: string[] = [];
      for (const l of lessons) {
        const at = `${l.file}#${l.slug}`;
        const cards = buildGrammarCards({
          name: lang === "vi" ? l.name_vi : l.name_en,
          focus: l.focus,
          content: lang === "vi" ? l.content_vi : l.content_en,
        });
        if (cards.length < 7) problems.push(`${at}: only ${cards.length} cards`);
        if (cardMinutes(cards) > MAX_LESSON_CARD_MINUTES) problems.push(`${at}: ${cardMinutes(cards)} minutes`);
        for (const c of cards) {
          if (c.kind === "teach" && (!c.say || !(c.example || c.rows.length)))
            problems.push(`${at}: teach card "${c.title}" has no explanation or example`);
          if (c.kind === "mistake" && (!c.why || c.wrong === c.right))
            problems.push(`${at}: mistake card "${c.title}" is empty or the same`);
          if (c.kind === "check" && (new Set(c.options).size !== 2 || !c.why)) problems.push(`${at}: check card is not a real question`);
          if (c.kind === "recap" && c.points.length < 2) problems.push(`${at}: recap has ${c.points.length} points`);
        }
      }
      expect(problems).toEqual([]);
    });
  }
});
