import type { DbClient } from "../../../platform/user-context";
import type { AccountRemoval } from "../domain/account-repository";

const AUDIO_BUCKET = "speaking-audio";

export const supabaseAccountRemoval = (admin: DbClient): AccountRemoval => ({
  async deleteUserAudio(userId) {
    const bucket = admin.storage.from(AUDIO_BUCKET);
    const { data: attempts, error: listError } = await bucket.list(userId);
    if (listError || !attempts?.length) return;
    const paths: string[] = [];
    for (const attempt of attempts) {
      const { data: files } = await bucket.list(`${userId}/${attempt.name}`);
      for (const file of files ?? []) paths.push(`${userId}/${attempt.name}/${file.name}`);
      if (!files?.length) paths.push(`${userId}/${attempt.name}`);
    }
    if (!paths.length) return;
    const { error } = await bucket.remove(paths);
    if (error) throw error;
  },
  async deleteUser(userId) {
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) throw error;
  },
});
