import { dayNumber, localDay } from "./streak";

export type NotificationKind = "plan_left" | "srs_due" | "streak" | "done" | "badge" | "note";

export type NotificationItem = {
  key: string;
  kind: NotificationKind;
  params: Record<string, string | number>;
  day: string;
  group: 0 | 1 | 2;
  unread: boolean;
  stored: boolean;
  href: string;
};

export type NotificationsView = { today: string; items: NotificationItem[] };

export type XpEvent = { kind: string; amount: number; created_at: string };
export type StoredNotification = {
  id: string;
  kind: string;
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
};
export type StepLeft = { count: number; minutes: number; step: number };

export type NotificationsInput = {
  today: string;
  timezone: string;
  stepLeft: StepLeft | null;
  due: number;
  streak: number;
  metToday: boolean;
  events: XpEvent[];
  stored: StoredNotification[];
};

export const RECENT_DONE = 4;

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

export function buildNotifications(input: NotificationsInput): NotificationsView {
  const { today } = input;
  const reminders: NotificationItem[] = [];
  const remind = (kind: NotificationKind, params: NotificationItem["params"], href: string, unread = true) =>
    reminders.push({ key: `${kind}:${today}`, kind, params, day: today, group: 0, unread, stored: false, href });
  if (input.stepLeft && input.stepLeft.count > 0)
    remind("plan_left", { n: input.stepLeft.count, m: input.stepLeft.minutes, step: input.stepLeft.step }, "/ielts/plan");
  if (input.due > 0) remind("srs_due", { n: input.due }, "/ielts/vocab/review");
  if (input.streak >= 2) remind("streak", { n: input.streak, met: input.metToday ? 1 : 0 }, "/ielts/plan", !input.metToday);

  const dated: (NotificationItem & { at: string })[] = [
    ...input.events.slice(0, RECENT_DONE).map((e, i) => {
      const day = localDay(new Date(e.created_at), input.timezone);
      return {
        key: `done:${e.created_at}:${i}`,
        kind: "done" as const,
        params: { kind: e.kind, xp: e.amount },
        day,
        group: groupOf(today, day),
        unread: false,
        stored: false,
        href: DONE_HREF[e.kind] ?? "/ielts/stats",
        at: e.created_at,
      };
    }),
    ...input.stored.map((r) => {
      const day = localDay(new Date(r.created_at), input.timezone);
      const kind: NotificationKind = r.kind === "badge" ? "badge" : "note";
      return {
        key: r.id,
        kind,
        params: { title: r.title, body: r.body },
        day,
        group: groupOf(today, day),
        unread: r.read_at == null,
        stored: true,
        href: r.link ?? "/ielts/stats",
        at: r.created_at,
      };
    }),
  ].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));

  const items = [...reminders, ...dated.map(({ at: _at, ...item }) => item)].sort((a, b) => a.group - b.group);
  return { today, items };
}
