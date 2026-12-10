import { check } from "../../../platform/database/check-result";
import { db } from "../../../platform/database/supabase-admin";
import type { DbClient } from "../../../platform/user-context";
import type { UserAudioFiles, UserAudioRepository } from "../domain/shadowing-repository";
import type { TimedSentence, UserAudio } from "../domain/user-audio";

const BUCKET = "shadowing-user-audio";
const SIGNED_URL_SECONDS = 7200;

type Row = { id: string; title: string; audio_path: string; duration_seconds: number; sentences: TimedSentence[] };

const fromRow = (row: Row): UserAudio => ({
  id: row.id,
  title: row.title,
  audioPath: row.audio_path,
  durationSeconds: row.duration_seconds,
  sentences: row.sentences,
});

export const supabaseUserAudio = (client: DbClient): UserAudioRepository => ({
  async count(userId) {
    const res = await client.from("shadowing_user_audio").select("id", { count: "exact", head: true }).eq("user_id", userId);
    if (res.error) throw new Error(res.error.message);
    return res.count ?? 0;
  },
  async listNewestFirst(userId) {
    const rows = check(
      await client
        .from("shadowing_user_audio")
        .select("id, title, audio_path, duration_seconds, sentences")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
    ) as unknown as Row[];
    return rows.map(fromRow);
  },
  async find(userId, id) {
    const found = await client
      .from("shadowing_user_audio")
      .select("id, title, audio_path, duration_seconds, sentences")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();
    if (found.error) throw new Error(found.error.message);
    return found.data ? fromRow(found.data as unknown as Row) : null;
  },
  async insert(userId, audio) {
    const res = await client.from("shadowing_user_audio").insert({
      id: audio.id,
      user_id: userId,
      title: audio.title,
      audio_path: audio.audioPath,
      duration_seconds: audio.durationSeconds,
      sentences: audio.sentences,
    });
    if (res.error) throw new Error(res.error.message);
  },
  async remove(id) {
    const res = await client.from("shadowing_user_audio").delete().eq("id", id);
    if (res.error) throw new Error(res.error.message);
  },
});

export const supabaseUserAudioFiles = (): UserAudioFiles => ({
  async createUploadUrl(path) {
    const { data, error } = await db().storage.from(BUCKET).createSignedUploadUrl(path);
    if (error) throw new Error(`upload url: ${error.message}`);
    return { token: data.token };
  },
  async exists(folder, name) {
    const stored = await db().storage.from(BUCKET).list(folder, { search: name });
    return Boolean(stored.data?.some((object) => object.name === name));
  },
  async remove(path) {
    await db().storage.from(BUCKET).remove([path]);
  },
  async signedUrls(paths) {
    const signed = check(await db().storage.from(BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS));
    return paths.map((_, index) => signed[index]?.signedUrl ?? null);
  },
});
