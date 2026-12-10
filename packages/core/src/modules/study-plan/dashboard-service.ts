import { contentDb } from "../../platform/database/content-client";
import { localDay } from "../progress";
import type { UserContext } from "../../platform/user-context";
import { predictBands, tierOf, type Tier } from "./band";
import { readBandInput, readPlacement, readPlanProfile } from "./data/index";
import { daysBetween } from "./dates";

export type DashboardHeader = {
  name: string | null;
  today: string;
  examDate: string | null;
  daysToExam: number | null;
  predicted: number;
  target: number;
  estimated: boolean;
  tier: Tier;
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
  return {
    attemptId: row.id,
    testId: row.test_ref!,
    skill: row.skill as ResumeCard["skill"],
    parts: row.parts ?? [],
    title: (test?.title as string | undefined) ?? null,
  };
}
