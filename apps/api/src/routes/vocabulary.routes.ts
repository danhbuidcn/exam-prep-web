import type { Hono } from "hono";
import { z } from "zod";
import {
  aiAvailable,
  answerStep,
  askNow,
  checkSentence,
  deckWords,
  deleteIdea,
  deleteWord,
  finishSession,
  importWords,
  libraryLevels,
  listCollocationPage,
  listCollocations,
  listDecks,
  listIdeas,
  listLibrary,
  listMyWords,
  listPhrasalPage,
  listPhrasalVerbs,
  lookupLibrary,
  previewWords,
  readSrsSettings,
  saveDeckTen,
  saveIdea,
  saveTen,
  saveWord,
  startSession,
  updateMeaning,
  updateSrsSettings,
  vocabLookup,
  vocabToday,
} from "@exam-prep/core";
import type { Env } from "../middleware/auth";
import { csvList, offsetOf, readJson } from "../http/request";

const kindSchema = z.enum(["word", "collocation", "phrasal"]);
const sourceSchema = z.enum([
  "library",
  "deck",
  "group",
  "reading",
  "listening",
  "writing",
  "speaking",
  "shadowing",
  "dictation",
  "manual",
  "import",
  "feedback",
  "misses",
]);
const filterSchema = z.object({
  q: z.string().max(60).optional(),
  cefr: z.array(z.string()).optional(),
  topic: z.array(z.string()).optional(),
});
const importSchema = z.object({ raw: z.string().max(1_100_000), format: z.enum(["list", "file"]) });

export function mountVocabulary(app: Hono<Env>) {
  app.get("/ielts/vocab/today", async (c) =>
    c.json({ ...(await vocabToday(c.get("user"))), aiAvailable: await aiAvailable(c.get("user").userId) }),
  );
  app.get("/ielts/vocab/levels", async (c) => c.json({ levels: await libraryLevels() }));
  app.get("/ielts/vocab/library", async (c) =>
    c.json(
      await listLibrary(c.get("user"), {
        q: c.req.query("q"),
        cefr: csvList(c.req.query("cefr")),
        topic: csvList(c.req.query("topic")),
        offset: offsetOf(c.req.query("offset")),
      }),
    ),
  );
  app.post("/ielts/vocab/library/study-ten", async (c) => {
    const input = filterSchema.extend({ random: z.boolean().optional() }).parse(await readJson(c.req));
    return c.json({ userWordIds: await saveTen(c.get("user"), input, Boolean(input.random)) });
  });
  app.get("/ielts/vocab/decks", async (c) => c.json({ decks: await listDecks(c.get("user"), c.req.query("cefr")) }));
  app.get("/ielts/vocab/decks/:id", async (c) => c.json({ words: await deckWords(c.get("user"), c.req.param("id")) }));
  app.post("/ielts/vocab/decks/:id/study-ten", async (c) => c.json({ userWordIds: await saveDeckTen(c.get("user"), c.req.param("id")) }));
  app.get("/ielts/vocab/collocations", async (c) => c.json({ items: await listCollocations(c.get("user")) }));
  app.get("/ielts/vocab/phrasal-verbs", async (c) => c.json({ items: await listPhrasalVerbs(c.get("user")) }));
  app.get("/ielts/vocab/collocation-list", async (c) => c.json(await listCollocationPage(c.get("user"), c.req.query())));
  app.get("/ielts/vocab/phrasal-list", async (c) => c.json(await listPhrasalPage(c.get("user"), c.req.query())));
  app.get("/ielts/vocab/ideas", async (c) => c.json(await listIdeas(c.get("user"))));
  app.post("/ielts/vocab/ideas", async (c) => {
    const input = z
      .object({
        text: z.string().trim().min(1).max(600),
        topic: z.string().nullable().optional(),
        ideaRef: z.string().uuid().nullable().optional(),
      })
      .parse(await readJson(c.req));
    return c.json({ id: await saveIdea(c.get("user"), input) }, 201);
  });
  app.delete("/ielts/vocab/ideas/:id", async (c) => {
    await deleteIdea(c.get("user"), c.req.param("id"));
    return c.body(null, 204);
  });

  app.get("/ielts/vocab/words", async (c) => c.json(await listMyWords(c.get("user"), c.req.query())));
  app.post("/ielts/vocab/words", async (c) => {
    const input = z
      .object({
        kind: kindSchema,
        contentRef: z.string().uuid().nullable().optional(),
        text: z.string().trim().max(100).nullable().optional(),
        meaning: z.string().trim().max(200).nullable().optional(),
        source: sourceSchema,
        sourceRef: z.string().max(200).nullable().optional(),
        sourceTitle: z.string().max(200).nullable().optional(),
        context: z.string().max(500).nullable().optional(),
      })
      .refine((v) => v.contentRef || v.text, "contentRef or text is required")
      .parse(await readJson(c.req));
    return c.json({ id: await saveWord(c.get("user"), input) }, 201);
  });
  app.patch("/ielts/vocab/words/:id", async (c) => {
    const { meaning } = z.object({ meaning: z.string().trim().max(200).nullable() }).parse(await readJson(c.req));
    await updateMeaning(c.get("user"), c.req.param("id"), meaning);
    return c.body(null, 204);
  });
  app.delete("/ielts/vocab/words/:id", async (c) => {
    await deleteWord(c.get("user"), c.req.param("id"));
    return c.body(null, 204);
  });
  app.get("/ielts/vocab/lookup", async (c) =>
    c.json({ library: await lookupLibrary(c.req.query("text") ?? ""), aiAvailable: await aiAvailable(c.get("user").userId) }),
  );
  app.post("/ielts/vocab/lookup-ai", async (c) => {
    const { text } = z.object({ text: z.string().trim().min(1).max(60) }).parse(await readJson(c.req));
    return c.json(await askNow(vocabLookup, { text }, c.get("user").userId));
  });
  app.post("/ielts/vocab/import/preview", async (c) => {
    const { raw, format } = importSchema.parse(await readJson(c.req));
    return c.json({ rows: await previewWords(c.get("user"), raw, format) });
  });
  app.post("/ielts/vocab/import", async (c) => {
    const { raw, format } = importSchema.parse(await readJson(c.req));
    return c.json({ added: await importWords(c.get("user"), raw, format) }, 201);
  });

  const settingsSchema = z.object({
    mode: z.enum(["recognition", "production", "mixed"]),
    batch: z.union([z.literal(0), z.literal(20), z.literal(40), z.literal(50)]),
    exercises: z.array(z.enum(["flip", "choice", "typing", "sentence"])).min(1),
  });
  app.get("/ielts/vocab/settings", async (c) =>
    c.json({ ...(await readSrsSettings(c.get("user"))), aiAvailable: await aiAvailable(c.get("user").userId) }),
  );
  app.put("/ielts/vocab/settings", async (c) =>
    c.json(await updateSrsSettings(c.get("user"), settingsSchema.parse(await readJson(c.req)))),
  );
  app.post("/ielts/vocab/sessions", async (c) => {
    const input = z
      .object({ kind: z.enum(["new", "review"]), userWordIds: z.array(z.string().uuid()).max(50).optional() })
      .parse(await readJson(c.req));
    return c.json(await startSession(c.get("user"), input), 201);
  });
  app.post("/ielts/vocab/answers", async (c) => {
    const input = z
      .object({
        userWordId: z.string().uuid(),
        direction: z.enum(["recognition", "production"]),
        rating: z.enum(["again", "hard", "good", "easy"]),
        exercise: z.enum(["flip", "choice", "typing", "sentence"]),
        usedHint: z.boolean().optional(),
        correct: z.boolean(),
        sessionId: z.string().uuid().optional(),
      })
      .parse(await readJson(c.req));
    return c.json(await answerStep(c.get("user"), input));
  });
  app.post("/ielts/vocab/sessions/:id/finish", async (c) => c.json(await finishSession(c.get("user"), c.req.param("id"))));
  app.post("/ielts/vocab/sentence", async (c) => {
    const { word, sentence } = z
      .object({ word: z.string().min(1).max(60), sentence: z.string().trim().min(1).max(300) })
      .parse(await readJson(c.req));
    return c.json(await checkSentence(c.get("user"), word, sentence));
  });
}
