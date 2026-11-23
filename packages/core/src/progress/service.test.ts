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
    expect(before).toEqual({ xp: 0, level: 1, streak: 0, goal: { xpToday: 0, goalXp: expect.any(Number), met: false } });
    const res = await awardXp(ctx, "listening_drill", "test");
    const after = await getProgressSummary(ctx);
    expect(res.total).toBe(10);
    expect(after.xp).toBe(10);
    expect(after.streak).toBe(1);
    // One finished item meets today's goal even below the XP target.
    expect(after.goal).toMatchObject({ xpToday: 10, met: true });
  });

  it("awardXpOnce pays an event once and leaves the streak and total alone on a repeat", async () => {
    const { awardXpOnce, getProgressSummary } = await import("./service");
    const before = await getProgressSummary(ctx);
    expect(await awardXpOnce(ctx, "vocab_session", "session-1")).toBe(true);
    expect(await awardXpOnce(ctx, "vocab_session", "session-1")).toBe(false);
    const after = await getProgressSummary(ctx);
    expect(after.xp).toBe(before.xp + 25);
    expect(after.streak).toBe(before.streak);
  });

  it("continues a streak from yesterday, resets after a gap, and awards streak and level badges once", async () => {
    const { awardXp } = await import("./service");
    const day = (offset: number) =>
      new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(Date.now() - offset * 86_400_000));
    // Streak of 2 that ended yesterday: today makes it 3 → streak_3.
    const seeded = await user.client.from("streaks").upsert({ user_id: user.id, current: 2, longest: 2, last_day: day(1) }, { onConflict: "user_id" });
    expect(seeded.error).toBeNull();
    const first = await awardXp(ctx, "listening_drill", "streak-a");
    expect(first.newBadges).toContain("streak_3");
    const again = await awardXp(ctx, "listening_drill", "streak-b");
    expect(again.newBadges).not.toContain("streak_3");
    const { data: row } = await user.client.from("streaks").select("current, longest").eq("user_id", user.id).single();
    expect(row).toEqual({ current: 3, longest: 3 });
    const { data: notes } = await user.client.from("notifications").select("body").eq("kind", "badge");
    expect(notes?.filter((n) => n.body === "3-day streak")).toHaveLength(1);

    // A gap of 2+ days restarts the streak at 1 but keeps the longest.
    await user.client.from("streaks").upsert({ user_id: user.id, current: 3, longest: 3, last_day: day(3) }, { onConflict: "user_id" });
    await awardXp(ctx, "listening_drill", "streak-c");
    const { data: reset } = await user.client.from("streaks").select("current, longest").eq("user_id", user.id).single();
    expect(reset).toEqual({ current: 1, longest: 3 });
  });

  it("counts full tests for the first_test badge", async () => {
    const { awardXp } = await import("./service");
    const res = await awardXp(ctx, "reading_full", "full-1");
    expect(res.newBadges).toContain("first_test");
  });
});
