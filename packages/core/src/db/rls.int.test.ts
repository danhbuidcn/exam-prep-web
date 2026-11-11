// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, createTestUser, hasSupabase, type TestUser } from "../test/users";

describe.skipIf(!hasSupabase)("auth schema and row-level security", () => {
  let a: TestUser;
  let b: TestUser;

  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    const svc = admin();
    await svc.from("xp_events").insert({ user_id: b.id, kind: "listening_drill", amount: 10 });
    await svc.from("notifications").insert({ user_id: b.id, kind: "badge", title: "t", body: "b" });
    await svc.from("ai_usage").upsert({ day: "2000-01-01", model: "rls-test", calls: 1 });
  });

  afterAll(async () => {
    await admin().from("ai_usage").delete().eq("model", "rls-test");
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("signup trigger creates a profile and streak row", async () => {
    const svc = admin();
    const { data: profile } = await svc.from("profiles").select("*").eq("user_id", a.id).single();
    expect(profile?.display_name).toBe(a.email.split("@")[0]);
    expect(profile?.ai_daily_limit).toBe(80);
    const { data: streak } = await svc.from("streaks").select("user_id").eq("user_id", a.id).maybeSingle();
    expect(streak?.user_id).toBe(a.id);
  });

  it("user reads own profile but not another user's", async () => {
    const own = await a.client.from("profiles").select("user_id").eq("user_id", a.id);
    expect(own.data).toHaveLength(1);
    const other = await a.client.from("profiles").select("user_id").eq("user_id", b.id);
    expect(other.data).toEqual([]);
  });

  it("user cannot read another user's xp_events or notifications", async () => {
    expect((await a.client.from("xp_events").select("id").eq("user_id", b.id)).data).toEqual([]);
    expect((await a.client.from("notifications").select("id").eq("user_id", b.id)).data).toEqual([]);
    expect((await b.client.from("xp_events").select("id")).data).toHaveLength(1);
  });

  it("user cannot write rows for another user", async () => {
    const res = await a.client.from("xp_events").insert({ user_id: b.id, kind: "x", amount: 1 });
    expect(res.error).not.toBeNull();
    await a.client.from("profiles").update({ display_name: "hacked" }).eq("user_id", b.id);
    const { data } = await admin().from("profiles").select("display_name").eq("user_id", b.id).single();
    expect(data?.display_name).not.toBe("hacked");
    for (const table of ["user_settings", "ielts_profiles", "toeic_profiles"] as const) {
      expect((await a.client.from(table).select("user_id").eq("user_id", b.id)).data).toEqual([]);
    }
  });

  it("user can update own profile but not the AI daily limit", async () => {
    const ok = await a.client.from("ielts_profiles").update({ minutes_per_day: 60 }).eq("user_id", a.id).select("minutes_per_day");
    expect(ok.data?.[0].minutes_per_day).toBe(60);
    const bad = await a.client.from("profiles").update({ ai_daily_limit: 9999 }).eq("user_id", a.id);
    expect(bad.error).not.toBeNull();
  });

  it("ai_usage and ai_cache are service-only", async () => {
    expect((await a.client.from("ai_usage").select("*")).data).toEqual([]);
    expect((await a.client.from("ai_cache").select("*")).data).toEqual([]);
  });

  it("consents: user adds and reads own rows only, never edits or deletes", async () => {
    const add = await a.client.from("consents").insert({ user_id: a.id, kind: "terms", granted: true, policy_version: "2026-11" });
    expect(add.error).toBeNull();
    await admin().from("consents").insert({ user_id: b.id, kind: "terms", granted: true, policy_version: "2026-11" });

    expect((await a.client.from("consents").select("id")).data).toHaveLength(1);
    expect((await a.client.from("consents").select("id").eq("user_id", b.id)).data).toEqual([]);

    const forB = await a.client.from("consents").insert({ user_id: b.id, kind: "voice", granted: true, policy_version: "2026-11" });
    expect(forB.error).not.toBeNull();
    const badKind = await a.client.from("consents").insert({ user_id: a.id, kind: "other", granted: true, policy_version: "x" });
    expect(badKind.error).not.toBeNull();

    await a.client.from("consents").update({ granted: false }).eq("user_id", a.id);
    await a.client.from("consents").delete().eq("user_id", a.id);
    const { data } = await admin().from("consents").select("granted").eq("user_id", a.id);
    expect(data).toEqual([{ granted: true }]);
  });

  it("signup metadata becomes consent rows and the voice setting", async () => {
    const svc = admin();
    const email = `test-${crypto.randomUUID()}@example.com`;
    const { data, error } = await svc.auth.admin.createUser({
      email,
      password: "test-password-123",
      email_confirm: true,
      user_metadata: { consent_terms: "true", consent_voice: "true", policy_version: "2026-11" },
    });
    expect(error).toBeNull();
    const id = data.user!.id;
    const rows = await svc.from("consents").select("kind, granted, policy_version").eq("user_id", id).order("kind");
    expect(rows.data).toEqual([
      { kind: "terms", granted: true, policy_version: "2026-11" },
      { kind: "voice", granted: true, policy_version: "2026-11" },
    ]);
    expect((await svc.from("user_settings").select("send_audio_to_ai").eq("user_id", id).single()).data?.send_audio_to_ai).toBe(true);
    await svc.auth.admin.deleteUser(id);
  });

  it("signup without metadata writes no consent rows", async () => {
    const fresh = await createTestUser();
    expect((await admin().from("consents").select("id").eq("user_id", fresh.id)).data).toEqual([]);
    expect((await admin().from("user_settings").select("send_audio_to_ai").eq("user_id", fresh.id).single()).data?.send_audio_to_ai).toBe(false);
    await fresh.remove();
  });

  it("user cannot create AI jobs directly", async () => {
    const res = await a.client
      .from("ai_jobs")
      .insert({ user_id: a.id, kind: "grade", input: {}, input_hash: "h", status: "done" });
    expect(res.error).not.toBeNull();
  });
});
