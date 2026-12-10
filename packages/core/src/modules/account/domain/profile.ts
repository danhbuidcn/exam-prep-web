import type { Profile } from "@exam-prep/shared";

export const SETTINGS_FIELDS = ["locale", "theme", "timezone", "reminder_time", "send_audio_to_ai"] as const;
export const IELTS_FIELDS = [
  "target_overall",
  "target_l",
  "target_r",
  "target_w",
  "target_s",
  "current_band",
  "exam_date",
  "minutes_per_day",
  "days_per_week",
  "purpose",
  "exam_experience",
  "difficulties",
  "road_pace",
] as const;
const ACCOUNT_FIELDS = ["display_name", "program", "onboarded_at"] as const;

export type ProfileRows = {
  profile: Record<string, unknown>;
  settings: Record<string, unknown>;
  ielts: Record<string, unknown>;
  toeic: Record<string, unknown>;
};

export const pickFields = <K extends string>(source: Record<string, unknown>, keys: readonly K[]) =>
  Object.fromEntries(keys.filter((key) => key in source).map((key) => [key, source[key]]));

export function profileFromRows(rows: ProfileRows): Profile {
  return {
    ...rows.profile,
    ...pickFields(rows.settings, SETTINGS_FIELDS),
    ...pickFields(rows.ielts, IELTS_FIELDS),
    ielts_module: rows.ielts.module,
    toeic_target: rows.toeic.target_score,
    toeic_exam_date: rows.toeic.exam_date,
  } as Profile;
}

export function splitProfilePatch(patch: Record<string, unknown>, roadStartUnit: (band: number | null) => number): ProfileRows {
  const ielts = pickFields(patch, IELTS_FIELDS);
  if ("onboarded_at" in patch && "current_band" in patch) ielts.road_start_unit = roadStartUnit(patch.current_band as number | null);
  if ("ielts_module" in patch) ielts.module = patch.ielts_module;
  const toeic: Record<string, unknown> = {};
  if ("toeic_target" in patch) toeic.target_score = patch.toeic_target;
  if ("toeic_exam_date" in patch) toeic.exam_date = patch.toeic_exam_date;
  return { profile: pickFields(patch, ACCOUNT_FIELDS), settings: pickFields(patch, SETTINGS_FIELDS), ielts, toeic };
}
