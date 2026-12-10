import { describe, expect, it } from "vitest";
import { z } from "zod";
import { DemoProvider } from "./demo-ai-provider";

const ask = (system: string) =>
  new DemoProvider().generateJson({
    system,
    prompt: JSON.stringify({ issues: [{ id: "i1", quote: "have chance" }], rewrite: "I have chance." }),
    schema: z.object({ feedback: z.string() }).passthrough(),
    kind: "rewrite_check",
  });

describe("demo AI provider", () => {
  it("writes its comments in the language the prompt asks for", async () => {
    expect((await ask("Write every comment in simple English.")).feedback).toBe(
      "Some errors are not fixed yet; look again at the red parts.",
    );
    expect((await ask("Write every comment in Vietnamese.")).feedback).toBe("Còn lỗi chưa sửa, xem lại phần gạch đỏ.");
  });
});
