import { AppError } from "@exam-prep/shared";
import type { Hono } from "hono";
import { buildTutorSystem, readProfile, tutorHistory, tutorRequestSchema } from "@exam-prep/core";
import { countCall, quotaStatus } from "@exam-prep/core/src/platform/ai/ai-budget";
import { getUserProvider } from "@exam-prep/core/src/platform/ai/user-keys";
import { todayInTimezone } from "@exam-prep/shared";
import type { Env } from "../middleware/auth";
import { readJson } from "../http/request";

export function mountTutor(app: Hono<Env>) {
  app.post("/ielts/tutor/chat", async (c) => {
    const body = tutorRequestSchema.parse(await readJson(c.req));
    const messages = tutorHistory(body.messages);
    if (messages.length === 0) throw new AppError("last_message_not_learner");

    const user = c.get("user");
    const provider = await getUserProvider(user.userId);
    if (!provider) return c.json({ error: "noai" }, 503);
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
