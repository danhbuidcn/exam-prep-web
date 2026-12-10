import { profileUpdateSchema, type Profile, type ProfileUpdate } from "@exam-prep/shared";
import type { ProfileRepository } from "../domain/account-repository";
import { profileFromRows, splitProfilePatch } from "../domain/profile";

export async function readProfile(profiles: ProfileRepository, userId: string): Promise<Profile> {
  return profileFromRows(await profiles.readRows(userId));
}

export async function updateProfile(
  profiles: ProfileRepository,
  userId: string,
  patch: ProfileUpdate,
  roadStartUnit: (band: number | null) => number,
): Promise<Profile> {
  const parsed = profileUpdateSchema.parse(patch) as Record<string, unknown>;
  await profiles.writeRows(userId, splitProfilePatch(parsed, roadStartUnit));
  return readProfile(profiles, userId);
}
