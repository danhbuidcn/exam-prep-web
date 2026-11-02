import "server-only";
import { GoogleGenAI } from "@google/genai";
import type { z } from "zod";
import { AiError, type AiProvider } from "./provider";

function modelName(model: "grade" | "light"): string {
  const name = model === "grade" ? process.env.GEMINI_MODEL_GRADE : process.env.GEMINI_MODEL_LIGHT;
  if (!name) throw new AiError("config", `Missing GEMINI_MODEL_${model.toUpperCase()}`);
  return name;
}

function toAiError(e: unknown): AiError {
  if (e instanceof AiError) return e;
  const status = (e as { status?: number })?.status;
  const msg = e instanceof Error ? e.message : String(e);
  if (status === 429 || /\b429\b|RESOURCE_EXHAUSTED/.test(msg)) return new AiError("quota", msg);
  return new AiError("network", msg);
}

export class GeminiProvider implements AiProvider {
  name = "gemini";
  private ai: GoogleGenAI;

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateJson<T>(req: {
    model: "grade" | "light";
    system: string;
    prompt: string;
    schema: z.ZodType<T>;
  }): Promise<T> {
    const model = modelName(req.model);
    let text: string | undefined;
    try {
      const res = await this.ai.models.generateContent({
        model,
        contents: req.prompt,
        config: { systemInstruction: req.system, responseMimeType: "application/json" },
      });
      text = res.text;
    } catch (e) {
      throw toAiError(e);
    }
    try {
      return req.schema.parse(JSON.parse(text ?? ""));
    } catch (e) {
      throw new AiError("invalid_json", e instanceof Error ? e.message : undefined);
    }
  }

  async *chat(req: { system: string; messages: { role: "user" | "model"; text: string }[] }): AsyncIterable<string> {
    const model = modelName("light");
    try {
      const stream = await this.ai.models.generateContentStream({
        model,
        contents: req.messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
        config: { systemInstruction: req.system },
      });
      for await (const chunk of stream) if (chunk.text) yield chunk.text;
    } catch (e) {
      throw toAiError(e);
    }
  }
}
