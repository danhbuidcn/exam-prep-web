import type { SpeakingPrompts, StoryItem } from "./shadow-lesson";
import type { UserAudio } from "./user-audio";

export type ShadowingLibrary = {
  stories(): Promise<StoryItem[]>;
  topics(): Promise<StoryItem[]>;
  speakingPrompts(): Promise<SpeakingPrompts[]>;
};

export type UserAudioRepository = {
  count(userId: string): Promise<number>;
  listNewestFirst(userId: string): Promise<UserAudio[]>;
  find(userId: string, id: string): Promise<UserAudio | null>;
  insert(userId: string, audio: UserAudio): Promise<void>;
  remove(id: string): Promise<void>;
};

export type UserAudioFiles = {
  createUploadUrl(path: string): Promise<{ token: string }>;
  exists(folder: string, name: string): Promise<boolean>;
  remove(path: string): Promise<void>;
  signedUrls(paths: string[]): Promise<(string | null)[]>;
};

export type StorySeenMarker = { markSeenToday(userId: string, itemRef: string, sentenceCount: number): Promise<void> };

export type ShadowXpAwarder = { awardSentenceOnce(ref: string): Promise<number> };
