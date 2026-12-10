import type { Hono } from "hono";
import { z } from "zod";
import {
  answerGrammar,
  answerGrammarCheck,
  checkGrammarSentence,
  continueGrammarCheck,
  grammarCheckResult,
  grammarExercises,
  grammarLesson,
  grammarMistakePage,
  grammarMistakes,
  grammarOverview,
  grammarTopic,
  resetGrammarLesson,
  setExplainLang,
  startGrammarCheck,
} from "@exam-prep/core";
import type { Env } from "../middleware/auth";
import { readJson } from "../http/request";

export function mountGrammar(app: Hono<Env>) {
  app.get("/ielts/grammar", async (c) => c.json(await grammarOverview(c.get("user"), c.req.query())));
  app.get("/ielts/grammar/topics/:slug", async (c) => c.json(await grammarTopic(c.get("user"), c.req.param("slug"))));
  app.get("/ielts/grammar/lessons/:topic/:lesson", async (c) =>
    c.json(await grammarLesson(c.get("user"), c.req.param("topic"), c.req.param("lesson"))),
  );
  app.get("/ielts/grammar/exercises/:lessonId", async (c) =>
    c.json({ exercises: await grammarExercises(c.get("user"), c.req.param("lessonId")) }),
  );
  app.post("/ielts/grammar/answers", async (c) => {
    const input = z
      .object({
        lessonId: z.string().uuid(),
        exerciseId: z.string().uuid(),
        answer: z.string().max(400),
        alreadyCorrect: z.boolean().optional(),
        retry: z.boolean().optional(),
        fromMistakes: z.boolean().optional(),
      })
      .parse(await readJson(c.req));
    return c.json(await answerGrammar(c.get("user"), input));
  });
  app.delete("/ielts/grammar/progress/:lessonId", async (c) => {
    await resetGrammarLesson(c.get("user"), c.req.param("lessonId"));
    return c.body(null, 204);
  });
  app.put("/ielts/grammar/lang", async (c) => {
    const { lang } = z.object({ lang: z.enum(["vi", "en"]) }).parse(await readJson(c.req));
    await setExplainLang(c.get("user"), lang);
    return c.body(null, 204);
  });
  app.get("/ielts/grammar/mistakes", async (c) => {
    const user = c.get("user");
    const lang = await user.db.from("user_settings").select("grammar_explain_lang").eq("user_id", user.userId).single();
    return c.json({ items: await grammarMistakes(user), explainLang: lang.data?.grammar_explain_lang ?? "vi" });
  });
  app.get("/ielts/grammar/mistake-list", async (c) => {
    const user = c.get("user");
    const lang = await user.db.from("user_settings").select("grammar_explain_lang").eq("user_id", user.userId).single();
    return c.json({ ...(await grammarMistakePage(user, c.req.query())), explainLang: lang.data?.grammar_explain_lang ?? "vi" });
  });
  app.post("/ielts/grammar/sentence", async (c) => {
    const { lessonId, sentence } = z
      .object({ lessonId: z.string().uuid(), sentence: z.string().trim().min(1).max(400) })
      .parse(await readJson(c.req));
    return c.json(await checkGrammarSentence(c.get("user"), lessonId, sentence));
  });
  app.post("/ielts/grammar/check", async (c) => {
    const { restart } = z.object({ restart: z.boolean().optional() }).parse(await readJson(c.req));
    return c.json(await startGrammarCheck(c.get("user"), { restart }), 201);
  });
  app.post("/ielts/grammar/check/:id/answers", async (c) => {
    const { exerciseRef, choice } = z
      .object({ exerciseRef: z.string().uuid(), choice: z.number().int().min(0).max(3).nullable() })
      .parse(await readJson(c.req));
    return c.json(await answerGrammarCheck(c.get("user"), c.req.param("id"), exerciseRef, choice));
  });
  app.post("/ielts/grammar/check/:id/continue", async (c) => {
    const { goOn } = z.object({ goOn: z.boolean() }).parse(await readJson(c.req));
    return c.json(await continueGrammarCheck(c.get("user"), c.req.param("id"), goOn));
  });
  app.get("/ielts/grammar/check/:id", async (c) => c.json(await grammarCheckResult(c.get("user"), c.req.param("id"))));
}
