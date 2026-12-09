import { beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_ENTRIES, clearContentCache, readCache, writeCache } from "./content-cache";

beforeEach(() => localStorage.clear());

describe("content cache", () => {
  it("reads back what was written, per kind, id and version", () => {
    writeCache("ielts-test", "a", 1, { n: 1 });
    expect(readCache("ielts-test", "a", 1)).toEqual({ n: 1 });
    expect(readCache("ielts-test", "a", 2)).toBeNull();
    expect(readCache("grammar", "a", 1)).toBeNull();
  });

  it("keeps at most MAX_ENTRIES and drops the oldest", () => {
    vi.useFakeTimers();
    for (let i = 0; i < MAX_ENTRIES + 3; i++) {
      vi.setSystemTime(1000 + i);
      writeCache("k", String(i), 1, i);
    }
    vi.useRealTimers();
    expect(readCache("k", "0", 1)).toBeNull();
    expect(readCache("k", "2", 1)).toBeNull();
    expect(readCache("k", "3", 1)).toBe(3);
    expect(readCache("k", String(MAX_ENTRIES + 2), 1)).toBe(MAX_ENTRIES + 2);
  });

  it("drops the oldest entries when the quota is full", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1);
    writeCache("k", "old", 1, "x");
    vi.setSystemTime(2);
    writeCache("k", "mid", 1, "y");
    vi.useRealTimers();
    const real = Storage.prototype.setItem;
    let failures = 1;
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, k: string, v: string) {
      if (k.startsWith("cc:k:new") && failures-- > 0) throw new DOMException("full", "QuotaExceededError");
      return real.call(this, k, v);
    });
    writeCache("k", "new", 1, "z");
    spy.mockRestore();
    expect(readCache("k", "new", 1)).toBe("z");
    expect(readCache("k", "old", 1)).toBeNull();
    expect(readCache("k", "mid", 1)).toBe("y");
  });

  it("gives up quietly when the value never fits or storage throws", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(() => writeCache("k", "big", 1, "z")).not.toThrow();
    spy.mockRestore();
    expect(readCache("k", "big", 1)).toBeNull();
  });

  it("ignores corrupt entries", () => {
    localStorage.setItem("cc:k:bad:1", "{not json");
    expect(readCache("k", "bad", 1)).toBeNull();
    expect(() => writeCache("k", "ok", 1, 1)).not.toThrow();
  });

  it("clears only cc: keys", () => {
    localStorage.setItem("attempt:1", "keep");
    writeCache("k", "a", 1, 1);
    clearContentCache();
    expect(readCache("k", "a", 1)).toBeNull();
    expect(localStorage.getItem("attempt:1")).toBe("keep");
  });
});
