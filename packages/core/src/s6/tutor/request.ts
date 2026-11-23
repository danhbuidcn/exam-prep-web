import { z } from "zod";

export const TUTOR_MAX_MESSAGES = 20;
export const TUTOR_MAX_CHARS = 2000;

export const tutorMessageSchema = z.object({
  role: z.enum(["user", "model"]),
  text: z.string().trim().min(1).max(TUTOR_MAX_CHARS),
});
export type TutorMessage = z.infer<typeof tutorMessageSchema>;

export const tutorRequestSchema = z.object({
  messages: z.array(tutorMessageSchema).min(1).max(200),
});

/** The last 20 messages, starting at a learner message (the provider needs `user` first) and ending at one. */
export function tutorHistory(messages: TutorMessage[]): TutorMessage[] {
  const recent = messages.slice(-TUTOR_MAX_MESSAGES);
  const first = recent.findIndex((m) => m.role === "user");
  return first < 0 || recent[recent.length - 1].role !== "user" ? [] : recent.slice(first);
}
