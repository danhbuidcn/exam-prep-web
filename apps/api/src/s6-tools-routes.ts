// S6 F6 tools: grade a pasted Writing Task 2 essay, write a sample answer. Both answer right away and store nothing.
import { gradePastedWriting, sampleWritingFor, SAMPLE_PROMPT_MIN_CHARS } from "@exam-prep/core";
import type { Hono } from "hono";
import { z } from "zod";
import type { Env } from "./auth";
import { ApiError } from "./errors";

async function jsonBody(req: { json(): Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError("validation_error", "Body must be JSON");
  }
}

const gradeBody = z.object({ prompt: z.string().trim().max(2000).default(""), text: z.string().trim().max(20000) });
const sampleBody = z.object({
  prompt: z.string().trim().min(SAMPLE_PROMPT_MIN_CHARS).max(2000),
  band: z.union([z.literal(7), z.literal(8), z.literal(9)]).default(7),
  idea: z.string().trim().max(1000).default(""),
});

export function mountTools(app: Hono<Env>) {
  // 200 `{status: "done"|"too_short"|"unavailable"|"quota"|"timeout"|"failed", ...}`
  app.post("/ielts/tools/grade-writing", async (c) => c.json(await gradePastedWriting(c.get("user"), gradeBody.parse(await jsonBody(c.req)))));
  app.post("/ielts/tools/sample-writing", async (c) => c.json(await sampleWritingFor(c.get("user"), sampleBody.parse(await jsonBody(c.req)))));
}
