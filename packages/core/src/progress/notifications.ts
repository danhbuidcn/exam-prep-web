// F9: notifications. Today's reminders are built from live data each time (they change during the day);
// finished work comes from `xp_events`; badges and other server notes are rows of `notifications`.
import { readRoad } from "../road/service";
import type { UserContext } from "../user-context";
import { getProgressSummary } from "./service";
import { dayNumber, localDay } from "./streak";

export type NotificationKind = "plan_left" | "srs_due" | "streak" | "done" | "badge" | "note";

export type NotificationItem = {
  /** Stable key: the row id for stored notes, `kind:day` for today's reminders. */
  key: string;
  kind: NotificationKind;
  /** Values for the UI text (the server sends keys, not words). */
  params: Record<string, string | number>;
  /** Local day it belongs to. */
  day: string;
  /** 0 = today, 1 = yesterday, 2 = earlier. */
  group: 0 | 1 | 2;
  unread: boolean;
  /** Read state is kept in the database; otherwise (today's reminders) on the device. */
  stored: boolean;
  href: string;
};

export type NotificationsView = { today: string; items: NotificationItem[] };

export type NotificationsInput = {
  today: string;
  timezone: string;
  /** Unfinished items of the current road step, or null without a road. */
  stepLeft: { count: number; minutes: number; step: number } | null;
  due: number;
  streak: number;
  metToday: boolean;
  events: { kind: string; amount: number; created_at: string }[];
  stored: { id: string; kind: string; title: string; body: string; link: string | null; read_at: string | null; created_at: string }[];
};

const RECENT_DONE = 4;

/** Where a finished XP event leads back to. */
const DONE_HREF: Record<string, string> = {
  vocab_session: "/ielts/vocab",
  grammar_correct: "/ielts/grammar",
  dictation_sentence: "/ielts/dictation",
  listening_drill: "/ielts/mock-tests",
  reading_drill: "/ielts/mock-tests",
  listening_full: "/ielts/mock-tests",
  reading_full: "/ielts/mock-tests",
  writing_submit: "/ielts/writing",
  rewrite_fixed: "/ielts/writing",
  speaking_submit: "/ielts/speaking",
  rewrite_spoken: "/ielts/speaking",
};

const groupOf = (today: string, day: string): 0 | 1 | 2 => {
  const gap = dayNumber(today) - dayNumber(day);
  return gap <= 0 ? 0 : gap === 1 ? 1 : 2;
};

/** Pure: today's reminders first, then finished work and stored notes, newest first inside each day group. */
export function buildNotifications(input: NotificationsInput): NotificationsView {
  const { today } = input;
  const reminders: NotificationItem[] = [];
  const remind = (kind: NotificationKind, params: NotificationItem["params"], href: string, unread = true) =>
    reminders.push({ key: `${kind}:${today}`, kind, params, day: today, group: 0, unread, stored: false, href });
  if (input.stepLeft && input.stepLeft.count > 0) remind("plan_left", { n: input.stepLeft.count, m: input.stepLeft.minutes, step: input.stepLeft.step }, "/ielts/plan");
  if (input.due > 0) remind("srs_due", { n: input.due }, "/ielts/vocab/review");
  if (input.streak >= 2) remind("streak", { n: input.streak, met: input.metToday ? 1 : 0 }, "/ielts/plan", !input.metToday);

  const dated: (NotificationItem & { at: string })[] = [
    ...input.events.slice(0, RECENT_DONE).map((e, i) => {
      const day = localDay(new Date(e.created_at), input.timezone);
      return { key: `done:${e.created_at}:${i}`, kind: "done" as const, params: { kind: e.kind, xp: e.amount }, day, group: groupOf(today, day), unread: false, stored: false, href: DONE_HREF[e.kind] ?? "/ielts/stats", at: e.created_at };
    }),
    ...input.stored.map((r) => {
      const day = localDay(new Date(r.created_at), input.timezone);
      const kind: NotificationKind = r.kind === "badge" ? "badge" : "note";
      return { key: r.id, kind, params: { title: r.title, body: r.body }, day, group: groupOf(today, day), unread: r.read_at == null, stored: true, href: r.link ?? "/ielts/stats", at: r.created_at };
    }),
  ].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));

  const items = [...reminders, ...dated.map(({ at: _at, ...item }) => item)].sort((a, b) => a.group - b.group);
  return { today, items };
}

async function readTimezone({ db, userId }: UserContext): Promise<string> {
  const { data, error } = await db.from("user_settings").select("timezone").eq("user_id", userId).single();
  if (error) throw error;
  return data.timezone;
}

async function countDue({ db }: UserContext): Promise<number> {
  const { count, error } = await db.from("srs_cards").select("id", { count: "exact", head: true }).lte("due", new Date().toISOString());
  if (error) throw error;
  return count ?? 0;
}

/** Current road step left to do; a learner without a road yet simply gets no such reminder. */
async function stepLeft(ctx: UserContext): Promise<NotificationsInput["stepLeft"]> {
  try {
    const road = await readRoad(ctx);
    const step = road.current.steps.find((s) => s.state === "current");
    if (!step) return null;
    const left = step.items.filter((i) => !i.done);
    return { count: left.length, minutes: left.reduce((sum, i) => sum + i.minutes, 0), step: step.no };
  } catch {
    return null;
  }
}

export async function readNotifications(ctx: UserContext): Promise<NotificationsView> {
  const since = new Date(Date.now() - 14 * 86_400_000).toISOString();
  const [timezone, progress, due, left, events, stored] = await Promise.all([
    readTimezone(ctx),
    getProgressSummary(ctx),
    countDue(ctx),
    stepLeft(ctx),
    ctx.db.from("xp_events").select("kind, amount, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(RECENT_DONE),
    ctx.db.from("notifications").select("id, kind, title, body, link, read_at, created_at").order("created_at", { ascending: false }).limit(30),
  ]);
  if (events.error) throw events.error;
  if (stored.error) throw stored.error;
  return buildNotifications({
    today: localDay(new Date(), timezone),
    timezone,
    stepLeft: left,
    due,
    streak: progress.streak,
    metToday: progress.goal.met,
    events: events.data ?? [],
    stored: stored.data ?? [],
  });
}

/** "Mark all as read" for stored notes (today's reminders are marked on the device). */
export async function markNotificationsRead({ db, userId }: UserContext): Promise<void> {
  const { error } = await db.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", userId).is("read_at", null);
  if (error) throw error;
}
