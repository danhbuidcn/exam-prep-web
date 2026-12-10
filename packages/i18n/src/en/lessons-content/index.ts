import type { Lesson } from "../../lesson-types";
import { listeningMapLessonEn } from "./listening-map";
import { readingTfngLessonEn } from "./reading-tfng";
import { speakingPart2LessonEn } from "./speaking-part2";
import { task1LessonsEn } from "./task1";
import { writingTask2LessonsEn } from "./writing-task2";

export const lessonsEn: readonly Lesson[] = [
  ...writingTask2LessonsEn,
  ...task1LessonsEn,
  speakingPart2LessonEn,
  readingTfngLessonEn,
  listeningMapLessonEn,
];
