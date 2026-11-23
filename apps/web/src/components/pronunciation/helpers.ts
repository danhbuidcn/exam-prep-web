import type { PronPathUnit, PronStepRef } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";

export const PRON_HREF = "/ielts/pronunciation";
export const SOUNDS_HREF = "/ielts/pronunciation/sounds";

/** The unit's name from the content, or the planned name while the unit has no content yet. */
export function unitName(locale: Locale, unit: Pick<PronPathUnit, "no" | "nameVi" | "nameEn">): string {
  return (locale === "en" ? unit.nameEn : unit.nameVi) ?? t(locale, `pron.unitName.${unit.no}`);
}

/** "Bước 3", "Ôn tập", "Kiểm tra chặng". */
export function stepName(locale: Locale, step: Pick<PronStepRef, "kind" | "no">): string {
  if (step.kind === "check") return t(locale, "pron.stepCheck");
  if (step.kind === "review") return t(locale, "pron.stepReview");
  return fill(t(locale, "pron.stepName"), { n: step.no });
}

/** "Bước 3 · 1 âm, nhiều cách viết" for learn steps, the plain name otherwise. */
export function stepFull(locale: Locale, step: Pick<PronStepRef, "kind" | "no"> & { titleVi: string; titleEn: string }): string {
  if (step.kind !== "learn") return stepName(locale, step);
  return fill(t(locale, "pron.stepFull"), { n: step.no, title: locale === "en" ? step.titleEn : step.titleVi });
}

/** What the step opens: the next step's name, or "Chặng k" when it is in the next unit. */
export function nextName(locale: Locale, from: Pick<PronStepRef, "unitNo">, next: PronStepRef | null): string {
  if (!next) return t(locale, "pron.pathEnd");
  return next.unitNo !== from.unitNo ? fill(t(locale, "pron.unitN"), { n: next.unitNo }) : stepName(locale, next);
}

export const JUST_PARAM = "just";
