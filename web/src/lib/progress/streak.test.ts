import { describe, expect, it } from "vitest";
import { dayNumber, localDay, nextStreak } from "./streak";

const VN = "Asia/Ho_Chi_Minh";

describe("nextStreak", () => {
  it("increments when last day was yesterday", () => {
    const r = nextStreak(
      { current: 3, longest: 5, last_day: "2026-10-30" },
      new Date("2026-10-31T01:00:00+07:00"),
      VN,
    );
    expect(r).toEqual({ current: 4, longest: 5, last_day: "2026-10-31" });
  });
  it("is unchanged on the same local day", () => {
    const r = nextStreak(
      { current: 3, longest: 5, last_day: "2026-10-31" },
      new Date("2026-10-31T10:00:00+07:00"),
      VN,
    );
    expect(r).toEqual({ current: 3, longest: 5, last_day: "2026-10-31" });
  });
  it("uses the profile timezone", () => {
    const now = new Date("2026-10-30T18:30:00Z");
    const s = { current: 1, longest: 1, last_day: "2026-10-30" };
    expect(nextStreak(s, now, VN).current).toBe(2);
    expect(nextStreak(s, now, "UTC").current).toBe(1);
  });
  it("resets to 1 after a gap", () => {
    const r = nextStreak(
      { current: 9, longest: 9, last_day: "2026-10-29" },
      new Date("2026-10-31T12:00:00+07:00"),
      VN,
    );
    expect(r).toEqual({ current: 1, longest: 9, last_day: "2026-10-31" });
  });
  it("starts at 1 with no history and updates longest", () => {
    const r = nextStreak(
      { current: 0, longest: 0, last_day: null },
      new Date("2026-10-31T12:00:00+07:00"),
      VN,
    );
    expect(r).toEqual({ current: 1, longest: 1, last_day: "2026-10-31" });
  });
  it("handles month boundaries", () => {
    const r = nextStreak(
      { current: 2, longest: 2, last_day: "2026-10-31" },
      new Date("2026-11-01T08:00:00+07:00"),
      VN,
    );
    expect(r.current).toBe(3);
  });
});

describe("localDay / dayNumber", () => {
  it("formats the local calendar day in the timezone", () => {
    expect(localDay(new Date("2026-10-31T20:00:00Z"), VN)).toBe("2026-11-01");
  });
  it("counts days across a DST change as one apiece", () => {
    const tz = "America/New_York"; // DST ends 2026-11-01
    const a = localDay(new Date("2026-10-31T12:00:00Z"), tz);
    const b = localDay(new Date("2026-11-01T12:00:00Z"), tz);
    expect(dayNumber(b) - dayNumber(a)).toBe(1);
  });
});
