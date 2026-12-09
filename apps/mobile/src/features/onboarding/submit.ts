import { makeSurveySchema, toAnswers, toOnboardingPayload, type Draft } from "@exam-prep/shared";
import { type ValidationCode } from "@exam-prep/i18n";

export type SubmitResult = { ok: true } | { ok: false; code?: ValidationCode };
type Post = (path: string, body: unknown) => Promise<unknown>;

/** Checks the answers with the shared schema, then saves them once. `code` is a validation message code. */
export async function submitSurvey(post: Post, draft: Draft, today: string): Promise<SubmitResult> {
  const parsed = makeSurveySchema(today).safeParse(toAnswers(draft));
  if (!parsed.success) return { ok: false, code: parsed.error.issues[0]?.message as ValidationCode };
  try {
    await post("/me/onboarding", toOnboardingPayload(parsed.data));
  } catch {
    return { ok: false };
  }
  return { ok: true };
}
