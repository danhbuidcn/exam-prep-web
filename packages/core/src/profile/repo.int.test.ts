// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { createTestUser, hasSupabase, type TestUser } from "../test/users";

import { readProfile, updateProfile } from "./repo";
import type { UserContext } from "../user-context";

let ctx: UserContext;

let user: TestUser;

describe.skipIf(!hasSupabase)("profile repo", () => {
  beforeAll(async () => {
    user = await createTestUser();
    ctx = { db: user.client, userId: user.id };
  });

  afterAll(async () => {
    await user?.remove();
  });

  it("updates and reads back minutes_per_day", async () => {
    await updateProfile(ctx, { minutes_per_day: 90 });
    expect((await readProfile(ctx)).minutes_per_day).toBe(90);
  });

  it("throws ZodError on invalid patch", async () => {
    await expect(updateProfile(ctx, { minutes_per_day: 5 })).rejects.toBeInstanceOf(ZodError);
  });
});
