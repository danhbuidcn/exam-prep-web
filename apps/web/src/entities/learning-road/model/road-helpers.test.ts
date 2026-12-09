import { describe, expect, it } from "vitest";
import { itemDetail } from "./road-helpers";

describe("itemDetail for speaking", () => {
  it("names the AI quick round when the item opens the examiner room", () => {
    const text = itemDetail("vi", {
      kind: "speaking",
      minutes: 20,
      questionType: null,
      href: "/ielts/speaking/exam?mode=quick&from=road&node=d3i2",
    });
    expect(text).toContain("AI hỏi 3 câu");
  });
});
