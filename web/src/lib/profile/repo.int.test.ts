// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { createTestUser, hasSupabase, type TestUser } from "@/test/users";

const session = vi.hoisted(() => ({ user: undefined as unknown as TestUser }));
vi.mock("@/lib/db/session", () => ({
  userDb: async () => session.user.client,
  requireUser: async () => ({ id: session.user.id, email: session.user.email }),
}));

import { getProfile, updateProfile } from "./repo";

describe.skipIf(!hasSupabase)("profile repo", () => {
  beforeAll(async () => {
    session.user = await createTestUser();
  });

  afterAll(async () => {
    await session.user?.remove();
  });

  it("updates and reads back minutes_per_day", async () => {
    await updateProfile({ minutes_per_day: 90 });
    expect((await getProfile()).minutes_per_day).toBe(90);
  });

  it("throws ZodError on invalid patch", async () => {
    await expect(updateProfile({ minutes_per_day: 5 })).rejects.toBeInstanceOf(ZodError);
  });
});
