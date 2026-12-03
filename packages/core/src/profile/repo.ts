import { profileUpdateSchema, type Database, type Profile, type ProfileUpdate } from "@exam-prep/shared";
import { startUnitFromSurvey } from "../road/curriculum";
import type { UserContext } from "../user-context";

type Upd<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];

// The profile is stored in 4 tables; callers see one flat object.
const SETTINGS = ["locale", "theme", "timezone", "reminder_time", "send_audio_to_ai"] as const;
const IELTS = [
  "target_overall", "target_l", "target_r", "target_w", "target_s",
  "current_band", "exam_date", "minutes_per_day", "days_per_week",
  "purpose", "exam_experience", "difficulties", "road_pace",
] as const;

function pick<K extends string>(patch: Record<string, unknown>, keys: readonly K[]) {
  return Object.fromEntries(keys.filter((k) => k in patch).map((k) => [k, patch[k]]));
}

export async function readProfile({ db, userId: id }: UserContext): Promise<Profile> {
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

export async function updateProfile(ctx: UserContext, patch: ProfileUpdate): Promise<Profile> {
  const parsed = profileUpdateSchema.parse(patch) as Record<string, unknown>;
  const { db, userId: id } = ctx;

  const profile = pick(parsed, ["display_name", "program", "onboarded_at"] as const);
  const settings = pick(parsed, SETTINGS);
  const ielts = pick(parsed, IELTS);
  // The survey (it also marks the user onboarded) picks the first unit of the road from the band the learner reports.
  if ("onboarded_at" in parsed && "current_band" in parsed) ielts.road_start_unit = startUnitFromSurvey(parsed.current_band as number | null);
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

  return readProfile(ctx);
}
