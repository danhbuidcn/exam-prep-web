// S3 routes: vocabulary, SRS sessions, grammar, dictation. Mounted under /api/v1 (auth via /ielts/*).
import type { Hono } from "hono";
import { z } from "zod";
import {
  aiAvailable,
  answerGrammar,
  answerGrammarCheck,
  answerStep,
  askNow,
  checkDictationSentence,
  checkGroupSentence,
  completeGroup,
  checkGrammarSentence,
  checkSentence,
  continueGrammarCheck,
  deckWords,
  deleteIdea,
  deleteWord,
  dictationHint,
  dictationSummary,
  finishSession,
  getDictation,
  getGroup,
  getRoot,
  getWordPage,
  grammarCheckResult,
  grammarExercises,
  grammarLesson,
  grammarMistakePage,
  grammarMistakes,
  grammarOverview,
  grammarTopic,
  importWords,
  libraryLevels,
  listCollocationPage,
  listCollocations,
  listDecks,
  listDictation,
  listDictationPage,
  listGroupPage,
  listGroups,
  listRootPage,
  listIdeas,
  listLibrary,
  listMyWords,
  listPhrasalPage,
  listPhrasalVerbs,
  lookupLibrary,
  nextGroupSlug,
  previewWords,
  readProfile,
  readSrsSettings,
  resetGrammarLesson,
  saveDeckTen,
  revealDictationSentence,
  saveDictationPosition,
  saveIdea,
  saveTen,
  saveWord,
  setExplainLang,
  startDictation,
  startGrammarCheck,
  startSession,
  updateMeaning,
  updateSrsSettings,
  vocabLookup,
  vocabOverview,
  vocabToday,
} from "@exam-prep/core";
import type { Env } from "./auth";
import { ApiError } from "./errors";

async function body(req: { json(): Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError("validation_error", "Body must be JSON");
  }
}

const list = (v: string | undefined) => (v ? v.split(",").filter(Boolean) : undefined);
const offsetOf = (v: string | undefined) => Math.max(0, Number(v) || 0);
const kindSchema = z.enum(["word", "collocation", "phrasal"]);
const sourceSchema = z.enum(["library", "deck", "group", "reading", "listening", "writing", "speaking", "shadowing", "dictation", "manual", "import", "feedback", "misses"]);
const filterSchema = z.object({ q: z.string().max(60).optional(), cefr: z.array(z.string()).optional(), topic: z.array(z.string()).optional() });
const importSchema = z.object({ raw: z.string().max(1_100_000), format: z.enum(["list", "file"]) });

export function mountS3(app: Hono<Env>) {
  // ---- Vocabulary (F1, F2) ----
  app.get("/ielts/vocab/today", async (c) => c.json({ ...(await vocabToday(c.get("user"))), aiAvailable: aiAvailable() }));
  app.get("/ielts/vocab/levels", async (c) => c.json({ levels: await libraryLevels() }));
  app.get("/ielts/vocab/library", async (c) =>
    c.json(await listLibrary(c.get("user"), { q: c.req.query("q"), cefr: list(c.req.query("cefr")), topic: list(c.req.query("topic")), offset: offsetOf(c.req.query("offset")) })),
  );
  app.post("/ielts/vocab/library/study-ten", async (c) => {
    const input = filterSchema.extend({ random: z.boolean().optional() }).parse(await body(c.req));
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
    const input = z.object({ text: z.string().trim().min(1).max(600), topic: z.string().nullable().optional(), ideaRef: z.string().uuid().nullable().optional() }).parse(await body(c.req));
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
      .parse(await body(c.req));
    return c.json({ id: await saveWord(c.get("user"), input) }, 201);
  });
  app.patch("/ielts/vocab/words/:id", async (c) => {
    const { meaning } = z.object({ meaning: z.string().trim().max(200).nullable() }).parse(await body(c.req));
    await updateMeaning(c.get("user"), c.req.param("id"), meaning);
    return c.body(null, 204);
  });
  app.delete("/ielts/vocab/words/:id", async (c) => {
    await deleteWord(c.get("user"), c.req.param("id"));
    return c.body(null, 204);
  });
  app.get("/ielts/vocab/lookup", async (c) => c.json({ library: await lookupLibrary(c.req.query("text") ?? ""), aiAvailable: aiAvailable() }));
  app.post("/ielts/vocab/lookup-ai", async (c) => {
    const { text } = z.object({ text: z.string().trim().min(1).max(60) }).parse(await body(c.req));
    return c.json(await askNow(vocabLookup, { text }, c.get("user").userId));
  });
  app.post("/ielts/vocab/import/preview", async (c) => {
    const { raw, format } = importSchema.parse(await body(c.req));
    return c.json({ rows: await previewWords(c.get("user"), raw, format) });
  });
  app.post("/ielts/vocab/import", async (c) => {
    const { raw, format } = importSchema.parse(await body(c.req));
    return c.json({ added: await importWords(c.get("user"), raw, format) }, 201);
  });

  // ---- Word groups, roots, entries (F9) ----
  app.get("/ielts/vocab/groups", async (c) => c.json(await listGroups(c.get("user"))));
  // Paged lists (search `q`, filters, `page`/`size`): docs/specs/design/lists.md
  app.get("/ielts/vocab/group-list", async (c) => c.json(await listGroupPage(c.get("user"), c.req.query())));
  app.get("/ielts/vocab/root-list", async (c) => c.json(await listRootPage(c.get("user"), c.req.query())));
  app.get("/ielts/vocab/overview", async (c) => {
    const user = c.get("user");
    const profile = await readProfile(user);
    return c.json({ ...(await vocabOverview(user, profile.timezone)), aiAvailable: aiAvailable() });
  });
  app.get("/ielts/vocab/next-group", async (c) => c.json({ slug: await nextGroupSlug(c.get("user")) }));
  app.get("/ielts/vocab/groups/:slug", async (c) => c.json(await getGroup(c.get("user"), c.req.param("slug"))));
  app.post("/ielts/vocab/groups/:slug/complete", async (c) => {
    const input = z.object({ firstTryCorrect: z.number().int().min(0).max(100), questions: z.number().int().min(0).max(100) }).parse(await body(c.req));
    return c.json(await completeGroup(c.get("user"), c.req.param("slug"), input), 201);
  });
  app.post("/ielts/vocab/groups/:slug/sentence", async (c) => {
    const { sentence } = z.object({ sentence: z.string().trim().min(1).max(300) }).parse(await body(c.req));
    return c.json(await checkGroupSentence(c.get("user"), c.req.param("slug"), sentence));
  });
  app.get("/ielts/vocab/roots/:slug", async (c) => c.json(await getRoot(c.get("user"), c.req.param("slug"))));
  app.get("/ielts/vocab/entries/:lemma", async (c) => c.json(await getWordPage(c.get("user"), c.req.param("lemma"))));

  // ---- SRS session (F3) ----
  const settingsSchema = z.object({
    mode: z.enum(["recognition", "production", "mixed"]),
    batch: z.union([z.literal(0), z.literal(20), z.literal(40), z.literal(50)]),
    exercises: z.array(z.enum(["flip", "choice", "typing", "sentence"])).min(1),
  });
  app.get("/ielts/vocab/settings", async (c) => c.json({ ...(await readSrsSettings(c.get("user"))), aiAvailable: aiAvailable() }));
  app.put("/ielts/vocab/settings", async (c) => c.json(await updateSrsSettings(c.get("user"), settingsSchema.parse(await body(c.req)))));
  app.post("/ielts/vocab/sessions", async (c) => {
    const input = z.object({ kind: z.enum(["new", "review"]), userWordIds: z.array(z.string().uuid()).max(50).optional() }).parse(await body(c.req));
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
      .parse(await body(c.req));
    return c.json(await answerStep(c.get("user"), input));
  });
  app.post("/ielts/vocab/sessions/:id/finish", async (c) => c.json(await finishSession(c.get("user"), c.req.param("id"))));
  app.post("/ielts/vocab/sentence", async (c) => {
    const { word, sentence } = z.object({ word: z.string().min(1).max(60), sentence: z.string().trim().min(1).max(300) }).parse(await body(c.req));
    return c.json(await checkSentence(c.get("user"), word, sentence));
  });

  // ---- Grammar (F4–F6) ----
  app.get("/ielts/grammar", async (c) => c.json(await grammarOverview(c.get("user"), c.req.query())));
  app.get("/ielts/grammar/topics/:slug", async (c) => c.json(await grammarTopic(c.get("user"), c.req.param("slug"))));
  app.get("/ielts/grammar/lessons/:topic/:lesson", async (c) => c.json(await grammarLesson(c.get("user"), c.req.param("topic"), c.req.param("lesson"))));
  app.get("/ielts/grammar/exercises/:lessonId", async (c) => c.json({ exercises: await grammarExercises(c.get("user"), c.req.param("lessonId")) }));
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
      .parse(await body(c.req));
    return c.json(await answerGrammar(c.get("user"), input));
  });
  app.delete("/ielts/grammar/progress/:lessonId", async (c) => {
    await resetGrammarLesson(c.get("user"), c.req.param("lessonId"));
    return c.body(null, 204);
  });
  app.put("/ielts/grammar/lang", async (c) => {
    const { lang } = z.object({ lang: z.enum(["vi", "en"]) }).parse(await body(c.req));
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
    const { lessonId, sentence } = z.object({ lessonId: z.string().uuid(), sentence: z.string().trim().min(1).max(400) }).parse(await body(c.req));
    return c.json(await checkGrammarSentence(c.get("user"), lessonId, sentence));
  });
  app.post("/ielts/grammar/check", async (c) => {
    const { restart } = z.object({ restart: z.boolean().optional() }).parse(await body(c.req));
    return c.json(await startGrammarCheck(c.get("user"), { restart }), 201);
  });
  app.post("/ielts/grammar/check/:id/answers", async (c) => {
    const { exerciseRef, choice } = z.object({ exerciseRef: z.string().uuid(), choice: z.number().int().min(0).max(3).nullable() }).parse(await body(c.req));
    return c.json(await answerGrammarCheck(c.get("user"), c.req.param("id"), exerciseRef, choice));
  });
  app.post("/ielts/grammar/check/:id/continue", async (c) => {
    const { goOn } = z.object({ goOn: z.boolean() }).parse(await body(c.req));
    return c.json(await continueGrammarCheck(c.get("user"), c.req.param("id"), goOn));
  });
  app.get("/ielts/grammar/check/:id", async (c) => c.json(await grammarCheckResult(c.get("user"), c.req.param("id"))));

  // ---- Dictation (F7) ----
  const modeSchema = z.enum(["full", "blanks"]);
  app.get("/ielts/dictation", async (c) => c.json({ items: await listDictation(c.get("user")) }));
  app.get("/ielts/dictation-list", async (c) => c.json(await listDictationPage(c.get("user"), c.req.query())));
  app.get("/ielts/dictation/:id", async (c) => c.json(await getDictation(c.get("user"), c.req.param("id"), modeSchema.parse(c.req.query("mode") ?? "full"))));
  app.post("/ielts/dictation/:id/attempts", async (c) => {
    const { mode } = z.object({ mode: modeSchema }).parse(await body(c.req));
    return c.json(await startDictation(c.get("user"), c.req.param("id"), mode), 201);
  });
  app.post("/ielts/dictation/attempts/:id/check", async (c) => {
    // `hints` from older clients is accepted and ignored: the server counts hints itself (C1).
    const input = z.object({ index: z.number().int().min(0).max(50), answers: z.array(z.string().max(60)).max(60), hints: z.number().int().min(0).max(60).optional() }).parse(await body(c.req));
    return c.json(await checkDictationSentence(c.get("user"), c.req.param("id"), { index: input.index, answers: input.answers }));
  });
  app.post("/ielts/dictation/attempts/:id/hint", async (c) => {
    const input = z.object({ index: z.number().int().min(0).max(50), box: z.number().int().min(0).max(60) }).parse(await body(c.req));
    return c.json(await dictationHint(c.get("user"), c.req.param("id"), input));
  });
  app.post("/ielts/dictation/attempts/:id/reveal", async (c) => {
    const { index } = z.object({ index: z.number().int().min(0).max(50) }).parse(await body(c.req));
    return c.json(await revealDictationSentence(c.get("user"), c.req.param("id"), index));
  });
  app.put("/ielts/dictation/attempts/:id", async (c) => {
    const { index } = z.object({ index: z.number().int().min(0).max(50) }).parse(await body(c.req));
    await saveDictationPosition(c.get("user"), c.req.param("id"), index);
    return c.body(null, 204);
  });
  app.get("/ielts/dictation/attempts/:id/summary", async (c) => c.json(await dictationSummary(c.get("user"), c.req.param("id"))));
}
