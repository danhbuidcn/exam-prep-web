import { check } from "../../../platform/database/check-result";
import { contentDb } from "../../../platform/database/content-client";
import type { SpeakingPrompts, StoryItem } from "../domain/shadow-lesson";
import type { ShadowingLibrary } from "../domain/shadowing-repository";

type StoryRow = {
  id: string;
  title: string;
  title_vi: string | null;
  cefr: string | null;
  topic: string | null;
  sentences: { text: string; vi: string; audio_path?: string | null }[];
};

const publicAudioUrl = (path: string | null | undefined) =>
  path ? contentDb().storage.from("audio").getPublicUrl(path).data.publicUrl : null;

const storyFromRow = (row: StoryRow): StoryItem => ({
  id: row.id,
  title: row.title,
  titleVi: row.title_vi,
  cefr: row.cefr,
  topic: row.topic,
  sentences: row.sentences.map((sentence) => ({ text: sentence.text, vi: sentence.vi, audioUrl: publicAudioUrl(sentence.audio_path) })),
});

export const supabaseShadowingLibrary = (speakingPrompts: () => Promise<SpeakingPrompts[]>): ShadowingLibrary => ({
  speakingPrompts,
  async stories() {
    const rows = check<StoryRow[]>(
      await contentDb()
        .from("dictation_items")
        .select("id, title, title_vi, cefr, topic, sentences, sort_order")
        .eq("program", "ielts")
        .is("archived_at", null)
        .order("sort_order"),
    );
    return rows.map(storyFromRow);
  },
});
