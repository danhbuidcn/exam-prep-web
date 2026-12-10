import type { Lesson } from "../../lesson-types";
import { listeningMapLessonVi } from "./listening-map";
import { readingTfngLessonVi } from "./reading-tfng";
import { speakingPart2LessonVi } from "./speaking-part2";
import { task1LessonsVi } from "./task1";
import { writingTask2LessonsVi } from "./writing-task2";

export const lessonsVi: readonly Lesson[] = [
  ...writingTask2LessonsVi,
  ...task1LessonsVi,
  speakingPart2LessonVi,
  readingTfngLessonVi,
  listeningMapLessonVi,
];
