import { describe, expect, it } from "vitest";
import { buildNotifications, type NotificationsInput } from "./notifications";

const base: NotificationsInput = {
  today: "2026-11-23",
  timezone: "Asia/Ho_Chi_Minh",
  stepLeft: null,
  due: 0,
  streak: 0,
  metToday: false,
  events: [],
  stored: [],
};

describe("buildNotifications", () => {
  it("is empty for a new learner", () => {
    expect(buildNotifications(base).items).toEqual([]);
  });

  it("builds today's reminders from the road step, due words and the streak", () => {
    const { items } = buildNotifications({ ...base, stepLeft: { count: 5, minutes: 65, step: 1 }, due: 12, streak: 6 });
    expect(items.map((i) => [i.kind, i.params, i.group, i.unread, i.stored])).toEqual([
      ["plan_left", { n: 5, m: 65, step: 1 }, 0, true, false],
      ["srs_due", { n: 12 }, 0, true, false],
      ["streak", { n: 6, met: 0 }, 0, true, false],
    ]);
    expect(items[0].key).toBe("plan_left:2026-11-23");
  });

  it("a streak already kept today is not unread, and a finished step is not a reminder", () => {
    const { items } = buildNotifications({ ...base, stepLeft: { count: 0, minutes: 0, step: 2 }, streak: 3, metToday: true });
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ kind: "streak", unread: false, params: { n: 3, met: 1 } });
  });

  it("groups finished work and stored notes by the user's local day, newest first", () => {
    const { items } = buildNotifications({
      ...base,
      events: [
        { kind: "vocab_session", amount: 25, created_at: "2026-11-23T02:00:00Z" },
        { kind: "grammar_correct", amount: 10, created_at: "2026-11-22T16:30:00Z" },
        { kind: "reading_drill", amount: 15, created_at: "2026-11-19T03:00:00Z" },
      ],
      stored: [
        {
          id: "n1",
          kind: "badge",
          title: "New badge",
          body: "3-day streak",
          link: null,
          read_at: null,
          created_at: "2026-11-23T03:00:00Z",
        },
      ],
    });
    expect(items.map((i) => [i.kind, i.group, i.unread])).toEqual([
      ["badge", 0, true],
      ["done", 0, false],
      ["done", 1, false],
      ["done", 2, false],
    ]);
    expect(items[1]).toMatchObject({ params: { kind: "vocab_session", xp: 25 }, href: "/ielts/vocab" });
    expect(items[0]).toMatchObject({ key: "n1", stored: true });
  });

  it("a stored note already read stays read", () => {
    const { items } = buildNotifications({
      ...base,
      stored: [
        {
          id: "n2",
          kind: "badge",
          title: "t",
          body: "b",
          link: "/ielts/stats",
          read_at: "2026-11-23T05:00:00Z",
          created_at: "2026-11-21T03:00:00Z",
        },
      ],
    });
    expect(items[0]).toMatchObject({ unread: false, group: 2, href: "/ielts/stats" });
  });
});
