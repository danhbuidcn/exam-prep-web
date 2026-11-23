// S6 tutor routes. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { buildTutorSystem, readProfile, tutorHistory, tutorRequestSchema } from "@exam-prep/core";
import { countCall, quotaStatus } from "@exam-prep/core/src/ai/budget";
import { getProvider } from "@exam-prep/core/src/ai/provider";
import { todayInTimezone } from "@exam-prep/shared";
import type { Env } from "./auth";
import { ApiError } from "./errors";

async function jsonBody(req: { json(): Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError("validation_error", "Body must be JSON");
  }
}

/**
 * POST /ielts/tutor/chat: streams the tutor's answer as plain text (the `<meta>` block is still in it;
 * the client splits it). Failures before the first word cost no AI call:
 * 503 `{error:"noai"}` (no key), 429 `{error:"quota", scope}` (daily cap), 502 `{error:"failed"}` (provider error).
 */
export function mountTutor(app: Hono<Env>) {
  app.post("/ielts/tutor/chat", async (c) => {
    const body = tutorRequestSchema.parse(await jsonBody(c.req));
    const messages = tutorHistory(body.messages);
    if (messages.length === 0) throw new ApiError("validation_error", "The last message must come from the learner");

    const provider = getProvider();
    if (!provider) return c.json({ error: "noai" }, 503);
    const user = c.get("user");
    const day = todayInTimezone();
    const quota = await quotaStatus(day, user.userId);
    if (quota !== "ok") return c.json({ error: "quota", scope: quota }, 429);

    const profile = await readProfile(user);
    const system = buildTutorSystem({
      name: profile.display_name,
      targetBand: profile.target_overall,
      examDate: profile.exam_date,
      locale: profile.locale === "en" ? "en" : "vi",
      today: day,
    });

    // Read the first chunk before answering, so a provider error is a clean 502 and costs no call.
    const chunks = provider.chat({ system, messages })[Symbol.asyncIterator]();
    let first: IteratorResult<string>;
    try {
      first = await chunks.next();
    } catch (e) {
      console.error("tutor chat failed", e);
      return c.json({ error: "failed" }, 502);
    }
    await countCall(day, "tutor");

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for (let r = first; !r.done; r = await chunks.next()) controller.enqueue(encoder.encode(r.value));
          controller.close();
        } catch (e) {
          console.error("tutor stream broke", e);
          controller.error(e);
        }
      },
      async cancel() {
        await chunks.return?.();
      },
    });
    return c.body(stream, 200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
  });
}
