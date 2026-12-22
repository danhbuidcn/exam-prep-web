import { AppError } from "@exam-prep/shared";
import { check } from "../../../platform/database/check-result";
import { contentDb } from "../../../platform/database/content-client";
import type { DictationItem } from "../domain/dictation";
import type { DictationContent } from "../domain/dictation-repository";

const ITEM_COLUMNS = "id, version, title, title_vi, cefr, topic, audio_url, sentences, sort_order";

export const supabaseDictationContent = (): DictationContent => ({
  async items() {
    return check<DictationItem[]>(
      await contentDb()
        .from("dictation_items")
        .select(ITEM_COLUMNS)
        .eq("program", "ielts")
        .is("archived_at", null)
        .or("source.is.null,source.neq.daily-topic")
        .order("sort_order"),
    );
  },
  async item(id) {
    const rows = check<DictationItem[]>(
      await contentDb()
        .from("dictation_items")
        .select(ITEM_COLUMNS)
        .eq("id", id)
        .is("archived_at", null)
        .or("source.is.null,source.neq.daily-topic")
        .order("version", { ascending: false })
        .limit(1),
    );
    if (!rows[0]) throw new AppError("dictation_not_found");
    return rows[0];
  },
  audioUrl(audioPath) {
    return audioPath ? contentDb().storage.from("audio").getPublicUrl(audioPath).data.publicUrl : null;
  },
});
