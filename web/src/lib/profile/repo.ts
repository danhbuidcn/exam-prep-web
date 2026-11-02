import { requireUser, userDb } from "@/lib/db/session";
import { profileUpdateSchema, type Profile, type ProfileUpdate } from "./schema";

export async function getProfile(): Promise<Profile> {
  const { id } = await requireUser();
  const { data, error } = await (await userDb()).from("profiles").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
}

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
