// S6 texts (Shadowing, Lessons, Tutor, Samples, Tools). One file per feature so workers never share a file.
import { lessonsMessages } from "./lessons";
import { samplesMessages } from "./samples";
import { shadowingMessages } from "./shadowing";
import { toolsMessages } from "./tools";
import { tutorMessages } from "./tutor";

export const s6Messages = {
  vi: { ...shadowingMessages.vi, ...lessonsMessages.vi, ...tutorMessages.vi, ...samplesMessages.vi, ...toolsMessages.vi },
  en: { ...shadowingMessages.en, ...lessonsMessages.en, ...tutorMessages.en, ...samplesMessages.en, ...toolsMessages.en },
} as const;
