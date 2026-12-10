import { AppError } from "@exam-prep/shared";
import { randomUUID } from "node:crypto";
import { db } from "../../platform/database/supabase-admin";
import type { UserContext } from "../../platform/user-context";
import type { ShadowLessonDetail } from "./service";
import { check } from "../../platform/database/check-result";

export const USER_AUDIO_BUCKET = "shadowing-user-audio";
export const USER_AUDIO_MAX_SECONDS = 600;
export const USER_AUDIO_MAX_BYTES = 15 * 1024 * 1024;
export const USER_AUDIO_MAX_LESSONS = 5;
export const USER_AUDIO_MAX_SENTENCES = 200;
export const USER_AUDIO_TYPES: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
};

export type TimedSentence = { text: string; start: number; end: number };

const wordCount = (text: string) => Math.max(1, text.split(/\s+/).filter(Boolean).length);

export function splitTranscript(transcript: string): string[] {
  return transcript
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+/))
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function timeSentences(sentences: string[], duration: number): TimedSentence[] {
  const total = sentences.reduce((sum, s) => sum + wordCount(s), 0);
  let used = 0;
  return sentences.map((text, i) => {
    const start = (used / total) * duration;
    used += wordCount(text);
    const end = i === sentences.length - 1 ? duration : (used / total) * duration;
    return { text, start: Math.round(start * 100) / 100, end: Math.round(end * 100) / 100 };
  });
}

type Row = { id: string; title: string; audio_path: string; duration_seconds: number; sentences: TimedSentence[] };

async function ownCount(ctx: UserContext): Promise<number> {
  const res = await ctx.db.from("shadowing_user_audio").select("id", { count: "exact", head: true }).eq("user_id", ctx.userId);
  if (res.error) throw new Error(res.error.message);
  return res.count ?? 0;
}

export async function startUserAudioUpload(ctx: UserContext, mimeType: string): Promise<{ path: string; token: string }> {
  if (!USER_AUDIO_TYPES[mimeType]) throw new AppError("audio_type_not_allowed");
  if ((await ownCount(ctx)) >= USER_AUDIO_MAX_LESSONS) throw new AppError("own_lessons_limit", { max: USER_AUDIO_MAX_LESSONS });
  const path = `${ctx.userId}/${randomUUID()}.${USER_AUDIO_TYPES[mimeType]}`;
  const { data, error } = await db().storage.from(USER_AUDIO_BUCKET).createSignedUploadUrl(path);
  if (error) throw new Error(`upload url: ${error.message}`);
  return { path, token: data.token };
}

export async function addUserAudio(
  ctx: UserContext,
  input: { title: string; path: string; durationSeconds: number; transcript: string },
): Promise<{ id: string }> {
  const [folder, name] = input.path.split("/");
  if (folder !== ctx.userId || !name || name.includes("..")) throw new AppError("audio_file_not_found");
  const remove = () => db().storage.from(USER_AUDIO_BUCKET).remove([input.path]);
  try {
    const sentences = splitTranscript(input.transcript);
    if (!sentences.length) throw new AppError("transcript_empty");
    if (sentences.length > USER_AUDIO_MAX_SENTENCES) throw new AppError("too_many_sentences", { max: USER_AUDIO_MAX_SENTENCES });
    const stored = await db().storage.from(USER_AUDIO_BUCKET).list(ctx.userId, { search: name });
    if (!stored.data?.some((o) => o.name === name)) throw new AppError("audio_file_not_found");
    if ((await ownCount(ctx)) >= USER_AUDIO_MAX_LESSONS) throw new AppError("own_lessons_limit", { max: USER_AUDIO_MAX_LESSONS });
    const id = name.replace(/\.[^.]+$/, "");
    const duration = Math.round(input.durationSeconds);
    const res = await ctx.db.from("shadowing_user_audio").insert({
      id,
      user_id: ctx.userId,
      title: input.title,
      audio_path: input.path,
      duration_seconds: duration,
      sentences: timeSentences(sentences, duration),
    });
    if (res.error) throw new Error(res.error.message);
    return { id: `us-${id}` };
  } catch (e) {
    await remove();
    throw e;
  }
}

export async function deleteUserAudio(ctx: UserContext, lessonId: string): Promise<void> {
  const found = await ctx.db
    .from("shadowing_user_audio")
    .select("id, audio_path")
    .eq("id", lessonId.slice(3))
    .eq("user_id", ctx.userId)
    .maybeSingle();
  if (found.error) throw new Error(found.error.message);
  const row = found.data;
  if (!row) throw new AppError("shadowing_lesson_not_found");
  const removed = await ctx.db.from("shadowing_user_audio").delete().eq("id", row.id);
  if (removed.error) throw new Error(removed.error.message);
  await db().storage.from(USER_AUDIO_BUCKET).remove([row.audio_path]);
}

export async function userLessons(ctx: UserContext): Promise<ShadowLessonDetail[]> {
  const rows = check(
    await ctx.db
      .from("shadowing_user_audio")
      .select("id, title, audio_path, duration_seconds, sentences")
      .eq("user_id", ctx.userId)
      .order("created_at", { ascending: false }),
  ) as unknown as Row[];
  if (!rows.length) return [];
  const signed = check(
    await db()
      .storage.from(USER_AUDIO_BUCKET)
      .createSignedUrls(
        rows.map((r) => r.audio_path),
        7200,
      ),
  );
  return rows.map((r, i) => ({
    id: `us-${r.id}`,
    kind: "user",
    title: r.title,
    category: "",
    cefr: "",
    seconds: r.duration_seconds,
    sentences: r.sentences.length,
    part: null,
    lines: r.sentences.map((s) => ({
      text: s.text,
      vi: null,
      audioUrl: signed[i]?.signedUrl ?? null,
      seconds: Math.max(0.5, s.end - s.start),
      start: s.start,
      end: s.end,
    })),
  }));
}
