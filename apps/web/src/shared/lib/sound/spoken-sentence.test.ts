import { describe, expect, it } from "vitest";
import { spokenSentence } from "./spoken-sentence";

describe("spokenSentence", () => {
  it("fills the blank and drops the verb hint", () => {
    expect(spokenSentence("My job ___ boring; I enjoy it a lot.", "isn't")).toBe("My job isn't boring; I enjoy it a lot.");
    expect(spokenSentence("In 2015, the company ___ (spend) $2 million.", "spent")).toBe("In 2015, the company spent $2 million.");
    expect(spokenSentence("She is at ___ home.", "(no article)")).toBe("She is at home.");
  });

  it("reads the answer when there is no blank, and never reads Vietnamese", () => {
    expect(spokenSentence("They moved. (→ câu hỏi)", "Did they move?")).toBe("Did they move?");
    expect(spokenSentence("Chọn từ đúng: I ___ a student", "am")).toBe("am");
    expect(spokenSentence("Câu nào đúng?", "Câu đầu tiên")).toBeNull();
  });
});
