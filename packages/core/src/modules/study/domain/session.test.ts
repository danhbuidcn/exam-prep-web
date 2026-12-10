import { describe, expect, it } from "vitest";
import { advanceQueue, nextTier, passesTier, pickDistractors, startTier, type ChoiceWord } from "./session";

describe("advanceQueue", () => {
  it("a wrong item comes back at the end exactly once", () => {
    const requeued = new Set<string>();
    let q = [{ key: "a" }, { key: "b" }];
    q = advanceQueue(q, false, requeued);
    expect(q.map((i) => i.key)).toEqual(["b", "a"]);
    q = advanceQueue(q, true, requeued);
    q = advanceQueue(q, false, requeued);
    expect(q).toEqual([]);
  });
});

describe("pickDistractors", () => {
  const w = (id: string, pos: string, cefr: string, meaningVi: string): ChoiceWord => ({ id, lemma: id, pos, cefr, meaningVi });
  it("prefers same part of speech and near level, skips same meaning", () => {
    const target = w("benefit", "noun", "B1", "lợi ích");
    const pool = [
      w("run", "verb", "B1", "chạy"),
      w("gain", "noun", "B1", "lợi ích"),
      w("climate", "noun", "A2", "khí hậu"),
      w("device", "noun", "B1", "thiết bị"),
      w("career", "noun", "A2", "sự nghiệp"),
      w("cat", "noun", "A1", "con mèo"),
    ];
    const picked = pickDistractors(target, pool).map((p) => p.id);
    expect(picked).toHaveLength(3);
    expect(picked).not.toContain("gain");
    expect(picked).not.toContain("run");
    expect(picked).toContain("device");
  });
});

describe("grammar gap check", () => {
  it("82% opens the next tier, 79% does not", () => {
    expect(passesTier(82, 100)).toBe(true);
    expect(passesTier(79, 100)).toBe(false);
  });
  it("start tier by band, next tier order", () => {
    expect(startTier(null)).toBe("a1a2");
    expect(startTier(3.5)).toBe("a1a2");
    expect(startTier(5)).toBe("foundation");
    expect(nextTier("foundation")).toBe("developing");
    expect(nextTier("advanced")).toBeNull();
  });
});
