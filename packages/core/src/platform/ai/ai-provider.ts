import type { z } from "zod";
import { DemoProvider } from "../../ws/demo-provider";
import { GeminiProvider } from "./gemini-ai-provider";

export type AiErrorCode = "invalid_json" | "quota" | "network" | "config";

export class AiError extends Error {
  constructor(public code: AiErrorCode, message?: string) {
    super(message ?? code);
    this.name = "AiError";
  }
}

export interface AiProvider {
  name: string;
  generateJson<T>(req: {
    model: "grade" | "light";
    system: string;
    prompt: string;
    schema: z.ZodType<T>;
    kind?: string;
  }): Promise<T>;
  chat(req: { system: string; messages: { role: "user" | "model"; text: string }[] }): AsyncIterable<string>;
}

export function getProvider(): AiProvider | null {
  if (process.env.AI_PROVIDER === "fake" && (process.env.NODE_ENV !== "production" || process.env.ALLOW_FAKE_AI === "1")) return new DemoProvider();
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  return new GeminiProvider(key);
}
