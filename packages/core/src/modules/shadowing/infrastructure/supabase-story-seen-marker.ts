import { randomUUID } from "node:crypto";
import { check } from "../../../platform/database/check-result";
import type { DbClient } from "../../../platform/user-context";
import type { StorySeenMarker } from "../domain/shadowing-repository";

export const supabaseStorySeenMarker = (client: DbClient): StorySeenMarker => ({
  async markSeenToday(userId, itemRef, sentenceCount) {
    const seenOn = new Date().toISOString().slice(0, 10);
    const marker = randomUUID();
    const rows = Array.from({ length: sentenceCount }, (_, index) => ({
      user_id: userId,
      item_ref: itemRef,
      sentence_index: index,
      seen_on: seenOn,
      attempt_id: marker,
    }));
    check(
      await client.from("dictation_seen").upsert(rows, { onConflict: "user_id,item_ref,sentence_index,seen_on", ignoreDuplicates: true }),
    );
  },
});
