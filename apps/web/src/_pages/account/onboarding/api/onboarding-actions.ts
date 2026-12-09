"use server";

import { redirect } from "next/navigation";
import { makeSurveySchema, todayInTimezone, toOnboardingPayload } from "@exam-prep/shared";
import { type ValidationCode } from "@exam-prep/i18n";
import { saveOnboarding } from "@/shared/server";

export type OnboardingResult = { code?: ValidationCode; failed?: boolean };

export async function submitOnboarding(answers: unknown): Promise<OnboardingResult> {
  const parsed = makeSurveySchema(todayInTimezone()).safeParse(answers);
  if (!parsed.success) return { code: parsed.error.issues[0]?.message as ValidationCode };
  let program: string;
  try {
    program = (await saveOnboarding(toOnboardingPayload(parsed.data))).program;
  } catch {
    return { failed: true };
  }
  redirect(program === "ielts" ? "/ielts/onboarding/ready" : "/");
}
