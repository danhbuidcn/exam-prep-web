import { db } from "../../../platform/database/supabase-admin";
import type { AudioStorage } from "../domain/speaking-attempt";

export const AUDIO_BUCKET = "speaking-audio";

export const supabaseAudioStorage: AudioStorage = {
  async upload(path, audio, contentType) {
    const { error } = await db().storage.from(AUDIO_BUCKET).upload(path, audio, { contentType, upsert: true });
    if (error) throw new Error(`upload: ${error.message}`);
  },
  async download(path) {
    const { data, error } = await db().storage.from(AUDIO_BUCKET).download(path);
    if (error || !data) return null;
    return new Uint8Array(await data.arrayBuffer());
  },
  async signedUrl(path, seconds) {
    const { data, error } = await db().storage.from(AUDIO_BUCKET).createSignedUrl(path, seconds);
    if (error || !data) throw new Error(error?.message ?? "sign failed");
    return data.signedUrl;
  },
};
