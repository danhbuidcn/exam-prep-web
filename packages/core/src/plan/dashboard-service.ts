// F8: the greeting block of the dashboard and the "continue" card of an unfinished test.
import { contentDb } from "../content/client";
import { localDay } from "../progress/streak";
import type { UserContext } from "../user-context";
import { predictBands, tierOf, type Tier } from "./band";
import { readBandInput, readPlacement, readPlanProfile } from "./data";
import { daysBetween } from "./dates";

export type DashboardHeader = {
  name: string | null;
  today: string;
  examDate: string | null;
  /** Days left to the exam; null without an exam date or when it has passed. */
  daysToExam: number | null;
  predicted: number;
  target: number;
  estimated: boolean;
  tier: Tier;
  /** The learner finished a placement check at least once. */
  hasPlacement: boolean;
};

export const daysToExamOf = (today: string, examDate: string | null) => {
  if (!examDate) return null;
  const days = daysBetween(today, examDate);
  return days >= 0 ? days : null;
};

export async function readDashboardHeader(ctx: UserContext): Promise<DashboardHeader> {
  const profile = await readPlanProfile(ctx);
  const [{ input }, placement] = await Promise.all([readBandInput(ctx, profile), readPlacement(ctx)]);
  const bands = predictBands(input);
  const today = localDay(new Date(), profile.timezone);
  return {
    name: profile.name,
    today,
    examDate: profile.examDate,
    daysToExam: daysToExamOf(today, profile.examDate),
    predicted: bands.overall,
    target: profile.targetOverall,
    estimated: bands.estimated,
    tier: tierOf(bands.overall),
    hasPlacement: placement != null,
  };
}

export type ResumeCard = { attemptId: string; testId: string; skill: "reading" | "listening"; parts: number[]; title: string | null };

/** Newest unfinished Reading / Listening practice (exam mode resumes from its own screen). */
export async function readResume({ db }: UserContext): Promise<ResumeCard | null> {
  const { data, error } = await db
    .from("attempts")
    .select("id, test_ref, skill, parts, started_at")
    .eq("status", "in_progress")
    .in("mode", ["practice", "drill"])
    .in("skill", ["reading", "listening"])
    .not("test_ref", "is", null)
    .order("started_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  const row = data?.[0];
  if (!row) return null;
  const { data: test } = await contentDb().from("tests").select("title").eq("id", row.test_ref!).maybeSingle();
  return { attemptId: row.id, testId: row.test_ref!, skill: row.skill as ResumeCard["skill"], parts: row.parts ?? [], title: (test?.title as string | undefined) ?? null };
}
