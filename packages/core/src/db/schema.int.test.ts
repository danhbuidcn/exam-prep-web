// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestUser, hasSupabase, type TestUser } from "../test/users";

describe.skipIf(!hasSupabase)("foundation schema", () => {
  let user: TestUser;

  beforeAll(async () => {
    user = await createTestUser();
  });

  afterAll(async () => {
    await user?.remove();
  });

  it("gives a new user a profile with defaults", async () => {
    const { data, error } = await user.client.from("profiles").select("*").eq("user_id", user.id).single();
    expect(error).toBeNull();
    expect(data?.program).toBe("ielts");
    expect(typeof data?.id).toBe("number");
    expect(data?.user_id).toBe(user.id);
    const ielts = await user.client.from("ielts_profiles").select("*").eq("user_id", user.id).single();
    expect(ielts.data?.minutes_per_day).toBe(120);
    const settings = await user.client.from("user_settings").select("*").eq("user_id", user.id).single();
    expect(settings.data?.locale).toBe("vi");
    const toeic = await user.client.from("toeic_profiles").select("*").eq("user_id", user.id).single();
    expect(toeic.error).toBeNull();
  });

  it("rejects minutes_per_day out of range", async () => {
    const { error } = await user.client.from("ielts_profiles").update({ minutes_per_day: 300 }).eq("user_id", user.id);
    expect(error).not.toBeNull();
  });

  it("rejects duplicate badge codes per user", async () => {
    const row = { user_id: user.id, code: "test-dup" };
    expect((await user.client.from("badges").insert(row)).error).toBeNull();
    expect((await user.client.from("badges").insert(row)).error).not.toBeNull();
  });
});
