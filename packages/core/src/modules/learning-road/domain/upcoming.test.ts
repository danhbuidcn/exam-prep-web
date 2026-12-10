import { describe, expect, it } from "vitest";
import { ROAD_TOTAL_DAYS } from "./days/index";
import { upcomingAfter } from "./upcoming";

describe("upcoming steps", () => {
  it("lists the next three steps with title and minutes", () => {
    const next = upcomingAfter(1);
    expect(next.map((u) => u.day)).toEqual([2, 3, 4]);
    expect(next[0].title.length).toBeGreaterThan(0);
    expect(next[0].title).not.toMatch(/^Ngày \d+ · /);
    expect(next[0].minutes).toBeGreaterThan(0);
  });
  it("stops at the end of the road", () => {
    expect(upcomingAfter(ROAD_TOTAL_DAYS - 1).map((u) => u.day)).toEqual([ROAD_TOTAL_DAYS]);
    expect(upcomingAfter(ROAD_TOTAL_DAYS + 1)).toEqual([]);
  });
});
