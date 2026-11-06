import "server-only";
import { cache } from "react";
import { readProfile, updateProfile as updateProfileFor } from "@exam-prep/core";
import type { Profile, ProfileUpdate } from "@exam-prep/shared";
import { requireUser, userDb } from "@/lib/db/session";

async function userContext() {
  const [{ id }, db] = await Promise.all([requireUser(), userDb()]);
  return { db, userId: id };
}

/** Cached per request: the layout and the page share one query. */
export const getProfile = cache(async (): Promise<Profile> => readProfile(await userContext()));

export async function updateProfile(patch: ProfileUpdate): Promise<Profile> {
  return updateProfileFor(await userContext(), patch);
}
