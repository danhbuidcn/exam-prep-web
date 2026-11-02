import { describe, expect, it } from "vitest";
import { makeProfileUpdateSchema } from "./schema";

const schema = makeProfileUpdateSchema("2026-10-31");
const MIN_MSG = "Thời gian học mỗi ngày phải từ 15 đến 240 phút";

describe("profileUpdateSchema", () => {
  it("accepts minutes_per_day 90", () => {
    expect(schema.safeParse({ minutes_per_day: 90 }).success).toBe(true);
  });
  it.each([10, 300])("rejects minutes_per_day %i with message", (n) => {
    const r = schema.safeParse({ minutes_per_day: n });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe(MIN_MSG);
  });
  it("rejects exam_date yesterday", () => {
    const r = schema.safeParse({ exam_date: "2026-10-30" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe("Ngày thi phải ở tương lai");
  });
  it("accepts exam_date today and null", () => {
    expect(schema.safeParse({ exam_date: "2026-10-31" }).success).toBe(true);
    expect(schema.safeParse({ exam_date: null }).success).toBe(true);
  });
  it("rejects target_overall 6.3, accepts 6.5", () => {
    expect(schema.safeParse({ target_overall: 6.3 }).success).toBe(false);
    expect(schema.safeParse({ target_overall: 6.5 }).success).toBe(true);
  });
  it("validates band range and toeic_target", () => {
    expect(schema.safeParse({ target_l: 9.5 }).success).toBe(false);
    expect(schema.safeParse({ target_l: 3.5 }).success).toBe(false);
    expect(schema.safeParse({ toeic_target: 5 }).success).toBe(false);
    expect(schema.safeParse({ toeic_target: 800 }).success).toBe(true);
  });
});
