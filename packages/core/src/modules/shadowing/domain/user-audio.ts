import { USER_PREFIX, type ShadowLessonDetail } from "./shadow-lesson";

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
export type UserAudio = { id: string; title: string; audioPath: string; durationSeconds: number; sentences: TimedSentence[] };

const wordCount = (text: string) => Math.max(1, text.split(/\s+/).filter(Boolean).length);

export function splitTranscript(transcript: string): string[] {
  return transcript
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+/))
    .map((sentence) => sentence.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function timeSentences(sentences: string[], duration: number): TimedSentence[] {
  const total = sentences.reduce((sum, sentence) => sum + wordCount(sentence), 0);
  let used = 0;
  return sentences.map((text, index) => {
    const start = (used / total) * duration;
    used += wordCount(text);
    const end = index === sentences.length - 1 ? duration : (used / total) * duration;
    return { text, start: Math.round(start * 100) / 100, end: Math.round(end * 100) / 100 };
  });
}

export function lessonFromUserAudio(audio: UserAudio, audioUrl: string | null): ShadowLessonDetail {
  return {
    id: `${USER_PREFIX}${audio.id}`,
    kind: "user",
    title: audio.title,
    category: "",
    cefr: "",
    seconds: audio.durationSeconds,
    sentences: audio.sentences.length,
    part: null,
    lines: audio.sentences.map((sentence) => ({
      text: sentence.text,
      vi: null,
      audioUrl,
      seconds: Math.max(0.5, sentence.end - sentence.start),
      start: sentence.start,
      end: sentence.end,
    })),
  };
}
