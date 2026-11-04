import { cache } from "react";
import { requireUser, userDb } from "@/lib/db/session";
import { profileUpdateSchema, type Profile, type ProfileUpdate } from "./schema";

/** Cached per request: the layout and the page share one query. */
export const getProfile = cache(async (): Promise<Profile> => {
  const { id } = await requireUser();
  const { data, error } = await (await userDb()).from("profiles").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
});

export async function updateProfile(patch: ProfileUpdate): Promise<Profile> {
  const parsed = profileUpdateSchema.parse(patch);
  const { id } = await requireUser();
  const { data, error } = await (await userDb())
    .from("profiles")
    .update(parsed)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}
