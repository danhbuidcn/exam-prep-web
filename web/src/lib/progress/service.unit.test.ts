import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
const maybeSingle = vi.fn();
vi.mock("@/lib/db/session", () => ({
  userDb: async () => ({
    rpc,
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }),
  }),
  requireUser: async () => ({ id: "user-1", email: "u@example.com" }),
}));
vi.mock("@/lib/profile/repo", () => ({
  getProfile: async () => ({ timezone: "Asia/Ho_Chi_Minh" }),
}));

import { getProgressSummary } from "./service";

describe("getProgressSummary", () => {
  beforeEach(() => {
    rpc.mockReset();
    maybeSingle.mockReset();
  });

  it("reads total XP through the xp_total function, not a row scan", async () => {
    rpc.mockResolvedValue({ data: 12_345, error: null });
    maybeSingle.mockResolvedValue({ data: null, error: null });
    const res = await getProgressSummary();
    expect(rpc).toHaveBeenCalledWith("xp_total", { p_user: "user-1" });
    expect(res.xp).toBe(12_345);
  });

  it("keeps the streak when last day is yesterday and drops it when older", async () => {
    rpc.mockResolvedValue({ data: 0, error: null });
    const day = (offset: number) =>
      new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(Date.now() - offset * 86_400_000));
    maybeSingle.mockResolvedValue({ data: { current: 4, longest: 4, last_day: day(1) }, error: null });
    expect((await getProgressSummary()).streak).toBe(4);
    maybeSingle.mockResolvedValue({ data: { current: 4, longest: 4, last_day: day(2) }, error: null });
    expect((await getProgressSummary()).streak).toBe(0);
  });
});
