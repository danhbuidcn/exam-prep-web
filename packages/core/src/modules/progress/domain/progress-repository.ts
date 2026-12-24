import type { StreakState } from "./streak";
import type { StoredNotification, XpEvent } from "./notifications";
import type { XpKind } from "./xp";

export type AwardedXp = { total: number; streak: number; ownedBadges: string[]; fullTests: number };

export type XpLedger = {
  award(userId: string, kind: XpKind, amount: number, ref: string | null): Promise<AwardedXp>;
  hasEvent(userId: string, kind: XpKind, ref: string): Promise<boolean>;
  total(userId: string): Promise<number>;
  streak(userId: string): Promise<StreakState>;
  eventsSince(since: Date, limit: number): Promise<XpEvent[]>;
};

export type NewNotification = { kind: string; title: string; body: string };

export type RewardStore = {
  grantBadges(userId: string, codes: string[]): Promise<void>;
  notify(userId: string, notes: NewNotification[]): Promise<void>;
  latestNotifications(limit: number): Promise<StoredNotification[]>;
  markAllRead(userId: string, at: Date, id?: string): Promise<void>;
};
