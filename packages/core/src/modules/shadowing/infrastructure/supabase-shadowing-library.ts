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
  sentences: { text: string; vi: string; audio_path?: string | null; lesson?: number }[];
};

const publicAudioUrl = (path: string | null | undefined) =>
  path ? contentDb().storage.from("audio").getPublicUrl(path).data.publicUrl : null;

const storyFromRow = (row: StoryRow): StoryItem => ({
  id: row.id,
  title: row.title,
  titleVi: row.title_vi,
  cefr: row.cefr,
  topic: row.topic,
  sentences: row.sentences.map((sentence) => ({
    text: sentence.text,
    vi: sentence.vi,
    audioUrl: publicAudioUrl(sentence.audio_path),
    lesson: sentence.lesson,
  })),
});

export const DAILY_TOPIC_SOURCE = "daily-topic";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rows = async (filter: (query: any) => any) =>
  check<StoryRow[]>(
    await filter(
      contentDb()
        .from("dictation_items")
        .select("id, title, title_vi, cefr, topic, sentences, sort_order")
        .eq("program", "ielts")
        .is("archived_at", null),
    ).order("sort_order"),
  );

export const supabaseShadowingLibrary = (speakingPrompts: () => Promise<SpeakingPrompts[]>): ShadowingLibrary => ({
  speakingPrompts,
  async stories() {
    return (await rows((query) => query.or(`source.is.null,source.neq.${DAILY_TOPIC_SOURCE}`))).map(storyFromRow);
  },
  async topics() {
    return (await rows((query) => query.eq("source", DAILY_TOPIC_SOURCE))).map(storyFromRow);
  },
});
