import type { UserContext } from "../../user-context";
import { roundOverall, type BandInput, type SkillCode } from "../band";

export type Rows<T> = { data: T[] | null; error: unknown };
export const rows = <T>(result: Rows<T>): T[] => {
  if (result.error) throw result.error;
  return result.data ?? [];
};

export type PlanProfile = {
  name: string | null;
  module: "academic" | "general";
  targetOverall: number;
  targets: Record<SkillCode, number>;
  currentBand: number | null;
  examDate: string | null;
  minutesPerDay: number;
  daysPerWeek: number;
  timezone: string;
  planStartDate: string | null;
  milestoneExt: number[];
  onboardedAt: string | null;
  /** First unit of the learning road, set once the learner's level is known (F11). */
  roadStartUnit: number | null;
  /** First day of the 0 → 7.0 road (Q11), set once the survey band is known. */
  roadStartDay: number | null;
  /** Months the learner wants to finish the road in: 12, 9 or 6 (Q35). */
  roadPace: number;
};

export async function readPlanProfile({ db, userId }: UserContext): Promise<PlanProfile> {
  const [p, s, i] = await Promise.all([
    db.from("profiles").select("display_name, onboarded_at").eq("user_id", userId).single(),
    db.from("user_settings").select("timezone").eq("user_id", userId).single(),
    db.from("ielts_profiles").select("*").eq("user_id", userId).single(),
  ]);
  for (const r of [p, s, i]) if (r.error) throw r.error;
  const row = i.data!;
  const target = Number(row.target_overall ?? 7);
  const skillTarget = (v: number | null) => (v == null ? target : Number(v));
  return {
    name: p.data!.display_name,
    module: row.module === "general" ? "general" : "academic",
    targetOverall: target,
    targets: { r: skillTarget(row.target_r), l: skillTarget(row.target_l), w: skillTarget(row.target_w), s: skillTarget(row.target_s) },
    currentBand: row.current_band == null ? null : Number(row.current_band),
    examDate: row.exam_date,
    minutesPerDay: row.minutes_per_day,
    daysPerWeek: row.days_per_week,
    timezone: s.data!.timezone,
    planStartDate: row.plan_start_date,
    milestoneExt: row.milestone_ext?.length === 4 ? row.milestone_ext : [0, 0, 0, 0],
    onboardedAt: p.data!.onboarded_at,
    roadStartUnit: row.road_start_unit ?? null,
    roadStartDay: row.road_start_day ?? null,
    roadPace: row.road_pace ?? 12,
  };
}

export const SKILL_CODE: Record<string, SkillCode> = { reading: "r", listening: "l" };

export type GradedPoint = { skill: SkillCode; band: number; at: string; attemptId: string; mode: string };

/** Graded Reading / Listening bands (full tests and exam sections), newest first, placement checks excluded. */
export async function readGradedBands({ db }: UserContext, since?: string): Promise<GradedPoint[]> {
  let query = db
    .from("attempts")
    .select("id, skill, band, submitted_at, mode")
    .eq("status", "submitted")
    .neq("mode", "diagnostic")
    .not("band", "is", null)
    .in("skill", ["reading", "listening"])
    .order("submitted_at", { ascending: false })
    .limit(500);
  if (since) query = query.gte("submitted_at", since);
  return rows(await query).map((r) => ({ skill: SKILL_CODE[r.skill!], band: Number(r.band), at: r.submitted_at!, attemptId: r.id, mode: r.mode }));
}

export type PlacementResult = { reading: number | null; listening: number | null; overall: number | null; at: string };

/** Newest placement-check band of each skill. */
export async function readPlacement({ db }: UserContext): Promise<PlacementResult | null> {
  const list = rows(
    await db.from("attempts").select("skill, band, submitted_at").eq("mode", "diagnostic").eq("status", "submitted").order("submitted_at", { ascending: false }).limit(10),
  );
  if (!list.length) return null;
  const latest = (skill: string) => list.find((r) => r.skill === skill && r.band != null);
  const reading = latest("reading")?.band ?? null;
  const listening = latest("listening")?.band ?? null;
  const r = reading == null ? null : Number(reading);
  const l = listening == null ? null : Number(listening);
  return { reading: r, listening: l, overall: r == null ? l : l == null ? r : roundOverall((r + l) / 2), at: list[0].submitted_at! };
}

export async function readBandInput(ctx: UserContext, profile: PlanProfile): Promise<{ input: BandInput; gradedCount: Record<SkillCode, number> }> {
  const [graded, placement] = await Promise.all([readGradedBands(ctx), readPlacement(ctx)]);
  const bySkill: Record<SkillCode, number[]> = { r: [], l: [], w: [], s: [] };
  for (const point of graded) bySkill[point.skill].push(point.band);
  return {
    input: {
      graded: bySkill,
      diagnostic: { ...(placement?.reading != null ? { r: placement.reading } : {}), ...(placement?.listening != null ? { l: placement.listening } : {}) },
      profileBand: profile.currentBand,
    },
    gradedCount: { r: bySkill.r.length, l: bySkill.l.length, w: 0, s: 0 },
  };
}
