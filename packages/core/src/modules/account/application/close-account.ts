import type { AccountRemoval, AiUsageReader } from "../domain/account-repository";

export async function deleteAccount(removal: AccountRemoval, userId: string): Promise<void> {
  await removal.deleteUserAudio(userId);
  await removal.deleteUser(userId);
}

export async function readAiUsage(usage: AiUsageReader, userId: string, day: string): Promise<{ used: number; limit: number }> {
  return usage.quotaOf(userId, day);
}
