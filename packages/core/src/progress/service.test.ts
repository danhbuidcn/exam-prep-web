// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { UserContext } from "../user-context";
import { createTestUser, hasSupabase, type TestUser } from "../test/users";

let ctx: UserContext;
let user: TestUser;

describe.skipIf(!hasSupabase)("progress service (integration)", () => {
  beforeAll(async () => {
    user = await createTestUser();
    ctx = { db: user.client, userId: user.id };
  });

  afterAll(async () => {
    await user?.remove();
  });

  it("awards XP and reports a summary", async () => {
    const { awardXp, getProgressSummary } = await import("./service");
    const before = await getProgressSummary(ctx);
    expect(before).toEqual({ xp: 0, level: 1, streak: 0 });
    const res = await awardXp(ctx, "listening_drill", "test");
    const after = await getProgressSummary(ctx);
    expect(res.total).toBe(10);
    expect(after.xp).toBe(10);
    expect(after.streak).toBe(1);
  });
});
