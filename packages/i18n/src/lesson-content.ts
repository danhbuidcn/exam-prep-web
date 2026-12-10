import { lessonsEn } from "./en/lessons-content";
import type { Lesson } from "./lesson-types";
import { lessonsVi } from "./vi/lessons-content";

export type * from "./lesson-types";

export function lessonContent(locale: "vi" | "en"): readonly Lesson[] {
  return locale === "en" ? lessonsEn : lessonsVi;
}
