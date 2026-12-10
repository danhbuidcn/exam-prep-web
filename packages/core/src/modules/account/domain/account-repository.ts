import type { ConsentKind } from "@exam-prep/shared";
import type { ConsentRow } from "./consent";
import type { ProfileRows } from "./profile";

export interface ConsentRepository {
  listNewestFirst(userId: string): Promise<ConsentRow[]>;
  add(userId: string, consent: { kind: ConsentKind; granted: boolean; policyVersion: string }): Promise<void>;
  setSendAudioToAi(userId: string, allowed: boolean): Promise<void>;
}

export interface ProfileRepository {
  readRows(userId: string): Promise<ProfileRows>;
  writeRows(userId: string, rows: ProfileRows): Promise<void>;
}

export interface AccountRemoval {
  deleteUserAudio(userId: string): Promise<void>;
  deleteUser(userId: string): Promise<void>;
}

export interface AiUsageReader {
  quotaOf(userId: string, day: string): Promise<{ used: number; limit: number }>;
}
