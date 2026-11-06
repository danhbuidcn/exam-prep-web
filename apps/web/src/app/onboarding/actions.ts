"use server";

import { redirect } from "next/navigation";
import { makeSurveySchema, todayInTimezone, toOnboardingPayload, type ValidationCode } from "@exam-prep/shared";
import { saveOnboarding } from "@/lib/api";

/** `code` is a validation code (shown with `validationMessages`); `failed` means the API call itself broke. */
export type OnboardingResult = { code?: ValidationCode; failed?: boolean };

/** Checks the answers again on the server, saves them once, then goes to the dashboard. */
export async function submitOnboarding(answers: unknown): Promise<OnboardingResult> {
  const parsed = makeSurveySchema(todayInTimezone()).safeParse(answers);
  if (!parsed.success) return { code: parsed.error.issues[0]?.message as ValidationCode };
  try {
    await saveOnboarding(toOnboardingPayload(parsed.data));
  } catch {
    return { failed: true };
  }
  redirect("/");
}
