// S6 lessons: public API of this feature (re-exported from the core index).
// The browser imports the pure files directly (`@exam-prep/core/src/s6/lessons/catalog`, `.../grade`).
export * from "./types";
export * from "./grade";
export * from "./catalog";
export { checkLessonAnswer, finishLesson, lessonCheck } from "./ai";
export type { LessonCheckResult } from "./ai";
