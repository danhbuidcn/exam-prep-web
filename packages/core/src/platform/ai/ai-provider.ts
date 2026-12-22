import type { z } from "zod";

export type AiErrorCode = "invalid_json" | "quota" | "network" | "config";

export class AiError extends Error {
  constructor(
    public code: AiErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = "AiError";
  }
}

export interface AiProvider {
  name: string;
  generateJson<T>(req: { model: "grade" | "light"; system: string; prompt: string; schema: z.ZodType<T>; kind?: string }): Promise<T>;
  chat(req: { system: string; messages: { role: "user" | "model"; text: string }[] }): AsyncIterable<string>;
}
