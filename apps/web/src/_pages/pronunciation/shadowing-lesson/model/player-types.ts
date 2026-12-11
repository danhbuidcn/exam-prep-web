import type { ShadowLessonDetail, ShadowScore } from "@exam-prep/core";

export type Lesson = ShadowLessonDetail & { prev: string | null; next: string | null };
export type Wait = "off" | "hand" | "3" | "5" | "10" | "15";
export type Options = { speed: number; rep: number; wait: Wait };
export type Result = ShadowScore & { xp: number };
export type Note = "silent" | "noSpeech" | "micDenied" | "micUnsupported" | "audioFailed" | null;
export type LibraryWord = {
  id: string;
  lemma: string;
  pos: string;
  ipaUs: string | null;
  meaningVi: string | null;
  exampleEn: string | null;
};

export const DEFAULT_OPTIONS: Options = { speed: 1, rep: 1, wait: "off" };
export const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
export const REPEATS = [1, 2, 3, 5, 10];
export const WAITS: Wait[] = ["off", "hand", "3", "5", "10", "15"];

export const bare = (w: string) =>
  w
    .toLowerCase()
    .replace(/[^a-z'-]/g, "")
    .replace(/^'+|'+$/g, "");
