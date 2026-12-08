import type { z } from "zod";
import type { AiProvider } from "./ai-provider";

export class FakeProvider implements AiProvider {
  name = "fake";
  calls = 0;

  constructor(private respond: unknown | (() => unknown) = {}) {}

  async generateJson<T>(req: { schema: z.ZodType<T> }): Promise<T> {
    this.calls++;
    const out = typeof this.respond === "function" ? (this.respond as () => unknown)() : this.respond;
    return req.schema.parse(out);
  }

  async *chat(): AsyncIterable<string> {
    this.calls++;
    yield "fake";
  }
}
