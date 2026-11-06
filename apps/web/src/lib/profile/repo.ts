import { cache } from "react";
import { requireUser, userDb } from "@/lib/db/session";
import type { Database } from "@exam-prep/shared";
import { profileUpdateSchema, type Profile, type ProfileUpdate } from "@exam-prep/shared";

type Upd<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];

// The profile is stored in 4 tables; callers see one flat object.
const SETTINGS = ["locale", "theme", "timezone", "reminder_time", "paused_until", "send_audio_to_ai"] as const;
const IELTS = [
  "target_overall", "target_l", "target_r", "target_w", "target_s",
  "current_band", "exam_date", "minutes_per_day", "days_per_week",
] as const;

function pick<K extends string>(patch: Record<string, unknown>, keys: readonly K[]) {
  return Object.fromEntries(keys.filter((k) => k in patch).map((k) => [k, patch[k]]));
}

async function readProfile(id: string): Promise<Profile> {
  const db = await userDb();
  const [p, s, i, t] = await Promise.all([
    db.from("profiles").select("*").eq("user_id", id).single(),
    db.from("user_settings").select("*").eq("user_id", id).single(),
    db.from("ielts_profiles").select("*").eq("user_id", id).single(),
    db.from("toeic_profiles").select("*").eq("user_id", id).single(),
  ]);
  for (const r of [p, s, i, t]) if (r.error) throw r.error;
  const settings = pick(s.data!, SETTINGS);
  const ielts = pick(i.data!, IELTS);
  return {
    ...p.data!,
    ...settings,
    ...ielts,
    ielts_module: i.data!.module,
    toeic_target: t.data!.target_score,
    toeic_exam_date: t.data!.exam_date,
  } as Profile;
}

/** Cached per request: the layout and the page share one query. */
export const getProfile = cache(async (): Promise<Profile> => {
  const { id } = await requireUser();
  return readProfile(id);
});

export async function updateProfile(patch: ProfileUpdate): Promise<Profile> {
  const parsed = profileUpdateSchema.parse(patch) as Record<string, unknown>;
  const { id } = await requireUser();
  const db = await userDb();

  const profile = pick(parsed, ["display_name", "program", "onboarded_at"] as const);
  const settings = pick(parsed, SETTINGS);
  const ielts = pick(parsed, IELTS);
  if ("ielts_module" in parsed) ielts.module = parsed.ielts_module;
  const toeic: Record<string, unknown> = {};
  if ("toeic_target" in parsed) toeic.target_score = parsed.toeic_target;
  if ("toeic_exam_date" in parsed) toeic.exam_date = parsed.toeic_exam_date;

  const writes = [
    Object.keys(profile).length && db.from("profiles").update(profile as Upd<"profiles">).eq("user_id", id),
    Object.keys(settings).length && db.from("user_settings").update(settings as Upd<"user_settings">).eq("user_id", id),
    Object.keys(ielts).length && db.from("ielts_profiles").update(ielts as Upd<"ielts_profiles">).eq("user_id", id),
    Object.keys(toeic).length && db.from("toeic_profiles").update(toeic as Upd<"toeic_profiles">).eq("user_id", id),
  ].filter(Boolean);
  for (const r of await Promise.all(writes)) if (r && r.error) throw r.error;

  return readProfile(id);
}
