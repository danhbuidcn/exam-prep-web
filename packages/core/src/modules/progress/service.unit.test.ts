import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
const maybeSingle = vi.fn();
const events = vi.fn();
vi.mock("../account", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readProfile: async () => ({ timezone: "Asia/Ho_Chi_Minh", minutes_per_day: 60 }),
}));

import { awardXpOnce, getProgressSummary, testXpRef } from "./service";

const ctx = {
  userId: "user-1",
  db: {
    rpc,
    from: (table: string) =>
      table === "xp_events" ? { select: () => ({ gte: () => ({ limit: events }) }) } : { select: () => ({ eq: () => ({ maybeSingle }) }) },
  },
} as never;

describe("getProgressSummary", () => {
  beforeEach(() => {
    rpc.mockReset();
    maybeSingle.mockReset();
    events.mockReset();
    events.mockResolvedValue({ data: [], error: null });
  });

  it("reports today's goal: minutes ÷ 3 XP, met once anything is done today", async () => {
    rpc.mockResolvedValue({ data: 100, error: null });
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
    maybeSingle.mockResolvedValue({ data: { current: 2, longest: 2, last_day: today }, error: null });
    events.mockResolvedValue({ data: [{ amount: 15, created_at: new Date().toISOString() }], error: null });
    expect((await getProgressSummary(ctx)).goal).toEqual({ xpToday: 15, goalXp: 20, met: true });
  });

  it("is not met before the first item of the day", async () => {
    rpc.mockResolvedValue({ data: 0, error: null });
    maybeSingle.mockResolvedValue({ data: null, error: null });
    expect((await getProgressSummary(ctx)).goal).toEqual({ xpToday: 0, goalXp: 20, met: false });
  });

  it("reads total XP through the xp_total function, not a row scan", async () => {
    rpc.mockResolvedValue({ data: 12_345, error: null });
    maybeSingle.mockResolvedValue({ data: null, error: null });
    const res = await getProgressSummary(ctx);
    expect(rpc).toHaveBeenCalledWith("xp_total", { p_user: "user-1" });
    expect(res.xp).toBe(12_345);
  });

  it("keeps the streak when last day is yesterday and drops it when older", async () => {
    rpc.mockResolvedValue({ data: 0, error: null });
    const day = (offset: number) =>
      new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(Date.now() - offset * 86_400_000));
    maybeSingle.mockResolvedValue({ data: { current: 4, longest: 4, last_day: day(1) }, error: null });
    expect((await getProgressSummary(ctx)).streak).toBe(4);
    maybeSingle.mockResolvedValue({ data: { current: 4, longest: 4, last_day: day(2) }, error: null });
    expect((await getProgressSummary(ctx)).streak).toBe(0);
  });
});

describe("awardXpOnce", () => {
  const paidCtx = (paid: { id: string }[]) => {
    const award = vi.fn().mockResolvedValue({ data: { total: 10, streak: 1, owned_badges: [], full_tests: 0 }, error: null });
    const filters: [string, unknown][] = [];
    const query = {
      eq: (column: string, value: unknown) => (filters.push([column, value]), query),
      limit: async () => ({ data: paid, error: null }),
    };
    const db = { rpc: award, from: () => ({ select: () => query, upsert: vi.fn(), insert: vi.fn() }) };
    return { ctx: { userId: "user-1", db } as never, award, filters };
  };

  it("pays nothing when the same kind and ref were already paid, even without a unique index", async () => {
    const { ctx, award, filters } = paidCtx([{ id: "event-1" }]);
    expect(await awardXpOnce(ctx, "listening_full", testXpRef("test-1"))).toBe(false);
    expect(award).not.toHaveBeenCalled();
    expect(filters).toEqual([
      ["user_id", "user-1"],
      ["kind", "listening_full"],
      ["ref", "test:test-1"],
    ]);
  });

  it("pays a first event", async () => {
    const { ctx, award } = paidCtx([]);
    expect(await awardXpOnce(ctx, "reading_drill", testXpRef("test-1", [3, 1]))).toBe(true);
    expect(award).toHaveBeenCalledWith("award_xp", { p_user: "user-1", p_kind: "reading_drill", p_amount: 15, p_ref: "test:test-1#13" });
  });
});

describe("testXpRef", () => {
  it("keys a whole test by its id and a drill by its sorted parts", () => {
    expect(testXpRef("t")).toBe("test:t");
    expect(testXpRef("t", [])).toBe("test:t");
    expect(testXpRef("t", [2, 1])).toBe(testXpRef("t", [1, 2]));
    expect(testXpRef("t", [1])).not.toBe(testXpRef("t", [1, 2]));
  });
});
