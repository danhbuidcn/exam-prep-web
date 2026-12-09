"use server";

import { unstable_rethrow } from "next/navigation";
import type { GradedPaste, SampleResult } from "@exam-prep/core";
import { callApi } from "@/shared/server";

export type ToolStatus = "unavailable" | "quota" | "timeout" | "failed";
export type GradeOutcome = { status: "done"; result: GradedPaste } | { status: "too_short"; wordCount: number } | { status: ToolStatus };
export type SampleOutcome = { status: "done"; result: SampleResult } | { status: ToolStatus };

async function ask<T extends { status: string }>(path: string, body: unknown): Promise<T | { status: "failed" }> {
  try {
    return await callApi<T>("POST", path, body);
  } catch (e) {
    unstable_rethrow(e);
    return { status: "failed" };
  }
}

export async function gradePastedAction(prompt: string, text: string) {
  return ask<GradeOutcome>("/ielts/tools/grade-writing", { prompt, text });
}
export async function sampleAction(prompt: string, band: 7 | 8 | 9, idea: string) {
  return ask<SampleOutcome>("/ielts/tools/sample-writing", { prompt, band, idea });
}
