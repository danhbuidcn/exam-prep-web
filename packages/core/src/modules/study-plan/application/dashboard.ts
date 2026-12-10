import { localDay } from "../../study";
import type { PlanPorts } from "./plan-ports";
import { predictBands, tierOf, type Tier } from "../domain/band";
import { readBandInput, readPlacement, readPlanProfile } from "./learner-data";
import { daysBetween } from "../domain/dates";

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

export async function readDashboardHeader(ports: PlanPorts): Promise<DashboardHeader> {
  const profile = await readPlanProfile(ports);
  const [{ input }, placement] = await Promise.all([readBandInput(ports, profile), readPlacement(ports)]);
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

export async function readResume(ports: PlanPorts): Promise<ResumeCard | null> {
  const row = await ports.store.resumeRow();
  if (!row) return null;
  const title = await ports.store.testTitle(row.test_ref!);
  return {
    attemptId: row.id,
    testId: row.test_ref!,
    skill: row.skill as ResumeCard["skill"],
    parts: row.parts ?? [],
    title,
  };
}
