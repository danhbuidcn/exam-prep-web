// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createTestUser, hasSupabase, type TestUser } from "@/test/users";

const session = vi.hoisted(() => ({ user: undefined as unknown as TestUser }));
vi.mock("@/lib/db/session", () => ({
  userDb: async () => session.user.client,
  requireUser: async () => ({ id: session.user.id, email: session.user.email }),
}));

describe.skipIf(!hasSupabase)("progress service (integration)", () => {
  beforeAll(async () => {
    session.user = await createTestUser();
  });

  afterAll(async () => {
    await session.user?.remove();
  });

  it("awards XP and reports a summary", async () => {
    const { awardXp, getProgressSummary } = await import("./service");
    const before = await getProgressSummary();
    expect(before).toEqual({ xp: 0, level: 1, streak: 0 });
    const res = await awardXp("listening_drill", "test");
    const after = await getProgressSummary();
    expect(res.total).toBe(10);
    expect(after.xp).toBe(10);
    expect(after.streak).toBe(1);
  });
});
