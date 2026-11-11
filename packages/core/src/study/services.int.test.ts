// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { contentDb, hasContentDb } from "../content/client";
import { createTestUser, hasSupabase, type TestUser } from "../test/users";
import type { UserContext } from "../user-context";
import { answerGrammar, grammarCatalog, grammarExercises, grammarMistakes, grammarOverview, answerGrammarCheck, startGrammarCheck } from "./grammar-service";
import { checkDictationSentence, getDictation, listDictation, startDictation } from "./dictation-service";
import { answerStep, finishSession, startSession, updateSrsSettings } from "./srs-service";
import { deleteWord, importWords, listLibrary, listMyWords, previewWords, saveWord } from "./vocab-service";

const ready = hasSupabase && hasContentDb;

describe.skipIf(!ready)("S3 services (local Supabase)", () => {
  let a: TestUser;
  let b: TestUser;
  let ca: UserContext;
  let cb: UserContext;

  beforeAll(async () => {
    [a, b] = await Promise.all([createTestUser(), createTestUser()]);
    ca = { db: a.client, userId: a.id } as UserContext;
    cb = { db: b.client, userId: b.id } as UserContext;
  });
  afterAll(async () => {
    await Promise.all([a?.remove(), b?.remove()]);
  });

  it("library search, save, and the other user does not see it", async () => {
    const lib = await listLibrary(ca, { q: "apple" });
    const apple = lib.words.find((w) => w.lemma === "apple")!;
    expect(apple.status).toBe("new");
    const id = await saveWord(ca, { kind: "word", contentRef: apple.id, source: "library", context: "An apple a day." });
    expect(await saveWord(ca, { kind: "word", contentRef: apple.id, source: "library" })).toBe(id);
    expect((await listLibrary(ca, { q: "apple" })).words.find((w) => w.id === apple.id)?.userWordId).toBe(id);
    expect((await listLibrary(cb, { q: "apple" })).words.find((w) => w.id === apple.id)?.userWordId).toBeNull();
    expect((await listMyWords(cb, {})).total).toBe(0);
  });

  it("a new-word session creates cards; good → due in ≥ 1 day; +25 XP once", async () => {
    await updateSrsSettings(ca, { mode: "mixed", batch: 40, exercises: ["flip", "choice", "typing"] });
    const session = await startSession(ca, { kind: "new" });
    const intro = session.steps.find((s) => s.exercise === "intro")!;
    const steps = session.steps.filter((s) => s.userWordId === intro.userWordId && s.direction);
    expect(steps.map((s) => s.exercise)).toEqual(["choice", "typing"]);
    expect(steps[0].choices).toHaveLength(4);
    const r = await answerStep(ca, { userWordId: intro.userWordId, direction: "recognition", rating: "good", exercise: "choice", correct: true, sessionId: session.sessionId });
    expect(r.nextDays).toBeGreaterThanOrEqual(1);
    expect((await finishSession(ca, session.sessionId)).xp).toBe(25);
    expect((await finishSession(ca, session.sessionId)).xp).toBe(0);
  });

  it("import preview splits library / custom / saved; delete removes the word", async () => {
    const preview = await previewWords(ca, "apple - táo\nbanana\nzzqword - từ lạ", "list");
    expect(preview.map((p) => p.group)).toEqual(["saved", "library", "custom"]);
    expect(await importWords(ca, "banana\nzzqword - từ lạ", "list")).toBe(2);
    const mine = await listMyWords(ca, {});
    const custom = mine.words.find((w) => w.text === "zzqword")!;
    expect(custom.meaningVi).toBe("từ lạ");
    await deleteWord(ca, custom.id);
    await expect(deleteWord(cb, mine.words[0].id)).rejects.toThrow();
  });

  it("grammar: correct answer +10 XP first time only; wrong goes to mistakes", async () => {
    const c = await grammarCatalog();
    const lesson = c.lessons.find((l) => l.kind === "lesson" && l.status === "ready")!;
    const ex = await grammarExercises(ca, lesson.id);
    const first = c.exercises.find((e) => e.id === ex[0].id)!;
    const right = await answerGrammar(ca, { lessonId: lesson.id, exerciseId: first.id, answer: first.answers[0] });
    expect(right).toMatchObject({ verdict: "correct", xp: 10 });
    expect((await answerGrammar(ca, { lessonId: lesson.id, exerciseId: first.id, answer: first.answers[0] })).xp).toBe(0);
    const second = c.exercises.find((e) => e.id === ex[1].id)!;
    const wrongLetter = "ABCD".split("").find((l) => l !== second.answers[0])!;
    expect((await answerGrammar(ca, { lessonId: lesson.id, exerciseId: second.id, answer: wrongLetter })).verdict).toBe("wrong");
    expect((await grammarMistakes(ca)).map((m) => m.exercise.id)).toContain(second.id);
    expect(await grammarMistakes(cb)).toEqual([]);
    expect((await answerGrammar(ca, { lessonId: lesson.id, exerciseId: second.id, answer: second.answers[0], fromMistakes: true })).verdict).toBe("correct");
    expect((await grammarMistakes(ca)).map((m) => m.exercise.id)).not.toContain(second.id);
    expect((await grammarOverview(ca)).next).toEqual({ kind: "check" });
  });

  it("gap check: wrong answers end the tier below 80%", async () => {
    let state = await startGrammarCheck(ca);
    expect(state.tier).toBe("a1a2");
    for (const q of state.questions) state = await answerGrammarCheck(ca, state.id, q.id, null);
    expect(state.tierDone).toBe(true);
    expect(state.canContinue).toBe(false);
    expect(state.finished).toBe(true);
    expect((await grammarOverview(ca)).next).toMatchObject({ kind: "lesson" });
  });

  it("dictation: full mode, 'ten' = '10', XP on first check only", async () => {
    const list = await listDictation(ca);
    expect(list.length).toBe(30);
    const withNumber = (await contentDb().from("dictation_items").select("id, sentences")).data!.find((d) =>
      (d.sentences as { text: string }[]).some((s) => /\b10\b/.test(s.text)),
    );
    const id = withNumber?.id ?? list[0].id;
    const lesson = await getDictation(ca, id, "full");
    const { id: attemptId } = await startDictation(ca, id, "full");
    const index = Math.max(0, lesson.sentences.findIndex((s) => s.words.includes("10")));
    const answers = lesson.sentences[index].words.map((w) => (w === "10" ? "ten" : w.toUpperCase()));
    const res = await checkDictationSentence(ca, attemptId, { index, answers, hints: 1 });
    expect(res.marks.every(Boolean)).toBe(true);
    expect(res.xp).toBe(9);
    expect((await checkDictationSentence(ca, attemptId, { index, answers, hints: 0 })).xp).toBe(0);
    await expect(checkDictationSentence(cb, attemptId, { index, answers, hints: 0 })).rejects.toThrow();
  });
});
