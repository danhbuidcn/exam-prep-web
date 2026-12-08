import { describe, expect, it } from "vitest";
import { inputHash } from "./prompt-hash";

describe("inputHash", () => {
  it("ignores object key order", () => {
    expect(inputHash("k", { a: 1, b: { c: 2, d: 3 } })).toBe(inputHash("k", { b: { d: 3, c: 2 }, a: 1 }));
  });
  it("differs by kind and by value", () => {
    expect(inputHash("k1", { a: 1 })).not.toBe(inputHash("k2", { a: 1 }));
    expect(inputHash("k", { a: 1 })).not.toBe(inputHash("k", { a: 2 }));
  });
});
