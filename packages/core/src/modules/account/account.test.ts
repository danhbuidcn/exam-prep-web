import { describe, expect, it } from "vitest";
import { addConsent, readConsents } from "./application/manage-consents";
import type { ConsentRepository } from "./domain/account-repository";
import type { ConsentRow } from "./domain/consent";
import { profileFromRows, splitProfilePatch } from "./domain/profile";

const memoryConsents = () => {
  const rows: ConsentRow[] = [];
  const audio: Record<string, boolean> = {};
  const repository: ConsentRepository = {
    listNewestFirst: async () => [...rows].reverse(),
    add: async (_, { kind, granted, policyVersion }) => {
      rows.push({ kind, granted, policy_version: policyVersion, created_at: `t${rows.length}` });
    },
    setSendAudioToAi: async (userId, allowed) => {
      audio[userId] = allowed;
    },
  };
  return { repository, audio };
};

describe("consents", () => {
  it("keeps the newest answer per kind and leaves unanswered kinds empty", async () => {
    const { repository } = memoryConsents();
    await addConsent(repository, "u1", { kind: "terms", granted: true, policyVersion: "v1" });
    await addConsent(repository, "u1", { kind: "terms", granted: false, policyVersion: "v2" });
    const consents = await readConsents(repository, "u1");
    expect(consents.terms).toEqual({ granted: false, policy_version: "v2", created_at: "t1" });
    expect(consents.voice).toBeNull();
  });

  it("turns sending audio to AI on or off with the voice consent only", async () => {
    const { repository, audio } = memoryConsents();
    await addConsent(repository, "u1", { kind: "terms", granted: true, policyVersion: "v1" });
    expect(audio).toEqual({});
    await addConsent(repository, "u1", { kind: "voice", granted: true, policyVersion: "v1" });
    expect(audio).toEqual({ u1: true });
  });
});

describe("profile rows", () => {
  it("routes each field of a patch to its table and starts the road from the survey band on onboarding", () => {
    const rows = splitProfilePatch(
      {
        display_name: "An",
        locale: "en",
        minutes_per_day: 60,
        onboarded_at: "2026-12-10",
        current_band: 5,
        ielts_module: "general",
        toeic_target: 700,
      },
      (band) => (band ?? 0) * 2,
    );
    expect(rows).toEqual({
      profile: { display_name: "An", onboarded_at: "2026-12-10" },
      settings: { locale: "en" },
      ielts: { minutes_per_day: 60, current_band: 5, road_start_unit: 10, module: "general" },
      toeic: { target_score: 700 },
    });
  });

  it("reads one profile back from the four tables", () => {
    const profile = profileFromRows({
      profile: { display_name: "An" },
      settings: { locale: "vi", user_id: "x" },
      ielts: { module: "academic", target_overall: 7 },
      toeic: { target_score: 800, exam_date: null },
    });
    expect(profile).toMatchObject({ display_name: "An", locale: "vi", target_overall: 7, ielts_module: "academic", toeic_target: 800 });
    expect(profile).not.toHaveProperty("user_id");
  });
});
