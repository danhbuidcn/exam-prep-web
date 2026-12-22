import { AppError, listOf, type ListSpec } from "@exam-prep/shared";
import { SHADOW_XP_MIN, scoreShadow, type ShadowScore } from "../domain/score";
import {
  STORY_PREFIX,
  TOPIC_PREFIX,
  lessonFromStory,
  lessonSummary,
  lessonsFromSpeaking,
  withNeighbours,
  type ShadowLesson,
  type ShadowLessonDetail,
  type ShadowLessonWithNeighbours,
  type StoryItem,
} from "../domain/shadow-lesson";
import type {
  ShadowXpAwarder,
  ShadowingLibrary,
  StorySeenMarker,
  UserAudioFiles,
  UserAudioRepository,
} from "../domain/shadowing-repository";
import { lessonFromUserAudio } from "../domain/user-audio";

export type ShadowingPorts = {
  library: ShadowingLibrary;
  userAudio: UserAudioRepository;
  files: UserAudioFiles;
  seen: StorySeenMarker;
  xp: ShadowXpAwarder;
  userId: string;
};

export async function ownLessons(ports: ShadowingPorts): Promise<ShadowLessonDetail[]> {
  const own = await ports.userAudio.listNewestFirst(ports.userId);
  if (!own.length) return [];
  const urls = await ports.files.signedUrls(own.map((audio) => audio.audioPath));
  return own.map((audio, index) => lessonFromUserAudio(audio, urls[index] ?? null));
}

async function allLessons(ports: ShadowingPorts): Promise<ShadowLessonDetail[]> {
  const [stories, topics, speaking, own] = await Promise.all([
    ports.library.stories(),
    ports.library.topics(),
    ports.library.speakingPrompts(),
    ownLessons(ports),
  ]);
  return [
    ...stories.map((story) => lessonFromStory(story)),
    ...topics.map((topic) => lessonFromStory(topic, TOPIC_PREFIX)),
    ...speaking.flatMap(lessonsFromSpeaking),
    ...own,
  ];
}

/** The shadowing library: daily topics live on their own page, not here. */
export async function listShadowing(ports: ShadowingPorts): Promise<ShadowLesson[]> {
  return (await allLessons(ports)).filter((lesson) => !lesson.id.startsWith(TOPIC_PREFIX)).map(lessonSummary);
}

export type TopicRow = { id: string; title: string; titleVi: string | null; cefr: string; topic: string | null; sentences: number; seconds: number };

export const TOPIC_LIST: ListSpec<TopicRow> = {
  mode: "page",
  size: 12,
  text: (item) => `${item.title} ${item.titleVi ?? ""} ${item.topic ?? ""}`,
  filters: { level: (item) => item.cefr, topic: (item) => item.topic },
};

const topicRow = (item: StoryItem): TopicRow => {
  const lesson = lessonFromStory(item, TOPIC_PREFIX);
  return { id: lesson.id, title: item.title, titleVi: item.titleVi, cefr: lesson.cefr, topic: item.topic, sentences: lesson.sentences, seconds: lesson.seconds };
};

export async function listTopicsPage(ports: ShadowingPorts, raw: Record<string, string | undefined>) {
  const rows = (await ports.library.topics()).map(topicRow);
  return listOf(rows, raw, TOPIC_LIST);
}

export async function getShadowing(ports: ShadowingPorts, id: string): Promise<ShadowLessonWithNeighbours> {
  const all = await allLessons(ports);
  const at = all.findIndex((lesson) => lesson.id === id);
  if (at < 0) throw new AppError("shadowing_lesson_not_found");
  if (id.startsWith(STORY_PREFIX)) await ports.seen.markSeenToday(ports.userId, id.slice(STORY_PREFIX.length), all[at].lines.length);
  return withNeighbours(all, at);
}

export async function scoreShadowSentence(
  ports: ShadowingPorts,
  id: string,
  index: number,
  said: string,
): Promise<ShadowScore & { xp: number }> {
  const lesson = (await allLessons(ports)).find((candidate) => candidate.id === id);
  if (!lesson) throw new AppError("shadowing_lesson_not_found");
  const line = lesson.lines[index];
  if (!line) throw new AppError("sentence_not_found");
  const score = scoreShadow(line.text, said);
  if (score.pct < SHADOW_XP_MIN) return { ...score, xp: 0 };
  const day = new Date().toISOString().slice(0, 10);
  return { ...score, xp: await ports.xp.awardSentenceOnce(`${id}:${index}:${day}`) };
}
