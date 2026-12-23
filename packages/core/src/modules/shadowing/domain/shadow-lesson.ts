import { dictationWords } from "../../study";

export type ShadowKind = "news" | "conversation" | "story" | "lesson" | "pronunciation" | "speaking_mock" | "user";
export const SHADOW_KINDS: ShadowKind[] = ["news", "conversation", "story", "lesson", "pronunciation", "speaking_mock"];

export type ShadowLesson = {
  id: string;
  kind: ShadowKind;
  title: string;
  category: string;
  cefr: string;
  seconds: number;
  sentences: number;
  part: 1 | 2 | 3 | null;
};
export type ShadowSentence = { text: string; vi: string | null; audioUrl: string | null; seconds: number; start?: number; end?: number };
export type ShadowLessonDetail = ShadowLesson & { lines: ShadowSentence[] };
export type ShadowLessonWithNeighbours = ShadowLessonDetail & { prev: string | null; next: string | null };

export type StoryItem = {
  id: string;
  title: string;
  titleVi: string | null;
  cefr: string | null;
  topic: string | null;
  sentences: { text: string; vi: string; audioUrl: string | null; lesson?: number }[];
};

export type SpeakingPart = 1 | 2 | 3;
export type SpeakingPrompts = { id: string; name: string; parts: [SpeakingPart, string[]][] };

export const STORY_PREFIX = "dc-";
export const TOPIC_PREFIX = "dt-";
export const USER_PREFIX = "us-";

const PART_CEFR = { 1: "B1", 2: "B2", 3: "C1" } as const;

export const sentenceSeconds = (text: string) => Math.max(2, Math.round((dictationWords(text).length / 2.5 + 0.8) * 10) / 10);

const totalSeconds = (lines: ShadowSentence[]) => Math.round(lines.reduce((sum, line) => sum + line.seconds, 0));

// A v4 topic has 3 lessons; each one can be practised alone as `dt-<topic id>-<n>` (n = 0..2).
export function lessonsFromTopic(item: StoryItem): ShadowLessonDetail[] {
  return [0, 1, 2]
    .map((n) => ({ ...item, id: `${item.id}-${n}`, sentences: item.sentences.filter((sentence) => sentence.lesson === n) }))
    .filter((part) => part.sentences.length)
    .map((part) => lessonFromStory(part, TOPIC_PREFIX));
}

export function lessonFromStory(item: StoryItem, prefix: string = STORY_PREFIX): ShadowLessonDetail {
  const lines = item.sentences.map((sentence) => ({
    text: sentence.text,
    vi: sentence.vi || null,
    audioUrl: sentence.audioUrl,
    seconds: sentenceSeconds(sentence.text),
  }));
  return {
    id: `${prefix}${item.id}`,
    kind: "story",
    title: item.title,
    category: item.titleVi ?? item.topic ?? "",
    cefr: item.cefr ?? "A2",
    seconds: totalSeconds(lines),
    sentences: lines.length,
    part: null,
    lines,
  };
}

export function lessonsFromSpeaking(test: SpeakingPrompts): ShadowLessonDetail[] {
  return test.parts
    .filter(([, texts]) => texts.length)
    .map(([part, texts]) => {
      const lines = texts.map((text) => ({ text, vi: null, audioUrl: null, seconds: sentenceSeconds(text) }));
      return {
        id: `sp-${test.id}-${part}`,
        kind: "speaking_mock" as const,
        title: `${test.name} · Part ${part}`,
        category: `Part ${part}`,
        cefr: PART_CEFR[part],
        seconds: totalSeconds(lines),
        sentences: lines.length,
        part,
        lines,
      };
    });
}

export const lessonSummary = ({ lines: _lines, ...rest }: ShadowLessonDetail): ShadowLesson => rest;

export function withNeighbours(all: ShadowLessonDetail[], at: number): ShadowLessonWithNeighbours {
  const lesson = all[at];
  const sameKind = all.filter((other) => other.kind === lesson.kind && other.id.slice(0, 3) === lesson.id.slice(0, 3));
  const position = sameKind.indexOf(lesson);
  return { ...lesson, prev: sameKind[position - 1]?.id ?? null, next: sameKind[position + 1]?.id ?? null };
}
