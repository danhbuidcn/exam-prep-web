// S3 F3: study / review session. The browser runs the queue; the server builds it and stores each answer.
import { randomUUID } from "node:crypto";
import { aiAvailable, askNow } from "../ai/jobs";
import { contentDb } from "../content/client";
import { awardXpOnce } from "../progress/service";
import type { UserContext } from "../user-context";
import { sentenceCheck } from "./ai-handlers";
import { pickDistractors, type ChoiceWord } from "./session";
import { daysUntil, masteryOf, newCardState, ratingNumber, reviewCard, type SrsCardState, type SrsDirection, type SrsRating } from "./srs";
import { pageAll, resolveMyWords, toLibraryWord, wordsByIds, type LibraryWord } from "./vocab-service";

export type VocabMode = "recognition" | "production" | "mixed";
export type Exercise = "flip" | "choice" | "typing" | "sentence";
export const EXERCISES: Exercise[] = ["flip", "choice", "typing", "sentence"];

export interface SrsSettings {
  mode: VocabMode;
  batch: number;
  exercises: Exercise[];
}

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export async function readSrsSettings(ctx: UserContext): Promise<SrsSettings> {
  const row = check<{ vocab_mode: VocabMode; vocab_batch: number; vocab_exercises: Exercise[] }>(
    await ctx.db.from("user_settings").select("vocab_mode, vocab_batch, vocab_exercises").eq("user_id", ctx.userId).single(),
  );
  return { mode: row.vocab_mode, batch: row.vocab_batch, exercises: row.vocab_exercises.filter((e) => EXERCISES.includes(e)) };
}

export async function updateSrsSettings(ctx: UserContext, s: SrsSettings): Promise<SrsSettings> {
  check(
    await ctx.db
      .from("user_settings")
      .update({ vocab_mode: s.mode, vocab_batch: s.batch, vocab_exercises: s.exercises })
      .eq("user_id", ctx.userId),
  );
  return s;
}

/** Exercise for one card direction. Recognition never uses typing or sentence. */
export function exerciseFor(direction: SrsDirection, enabled: Exercise[], opts: { random?: boolean; canSentence?: boolean } = {}): Exercise | null {
  const allowed = (direction === "recognition" ? ["choice", "flip"] : ["typing", "choice", "flip", ...(opts.canSentence ? ["sentence"] : [])]) as Exercise[];
  const usable = allowed.filter((e) => enabled.includes(e));
  if (!usable.length) return null;
  return opts.random ? usable[Math.floor(Math.random() * usable.length)] : usable[0];
}

const directionsOf = (mode: VocabMode): SrsDirection[] => (mode === "mixed" ? ["recognition", "production"] : [mode]);

export interface SessionWord {
  text: string;
  pos: string | null;
  cefr: string | null;
  ipaUs: string | null;
  definitionEn: string | null;
  exampleEn: string | null;
  meaningVi: string | null;
  variants: string[];
  /** F9 words with an entry: context sentence is the example (shown in bold on Recognition cards), plus a peek after each answer. */
  hasEntry?: boolean;
  forms?: string[];
  collocations?: string[];
}

export interface SessionStep {
  key: string;
  userWordId: string;
  direction: SrsDirection | null;
  exercise: Exercise | "intro";
  isNew: boolean;
  word: SessionWord;
  /** Multiple choice: 4 options (meanings for recognition, words for production) and the right index. */
  choices?: string[];
  answer?: number;
  /** Production choice: example sentence with the word blanked, when the example contains it. */
  cloze?: string | null;
}

export function cloze(example: string | null, word: string, variants: string[]): string | null {
  if (!example) return null;
  for (const form of [word, ...variants].sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`\\b${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (re.test(example)) return example.replace(re, "_____");
  }
  return null;
}

async function distractorPool(words: LibraryWord[]): Promise<ChoiceWord[]> {
  const pos = [...new Set(words.map((w) => w.pos).filter(Boolean))];
  const rows = check<Parameters<typeof toLibraryWord>[0][]>(
    await contentDb()
      .from("words")
      .select("id, lemma, pos, cefr, ipa_us, definition_en, example_en, meaning_vi, topic, variants")
      .is("archived_at", null)
      .not("meaning_vi", "is", null)
      .in("pos", pos.length ? pos : ["noun"])
      .order("ngsl_rank", { ascending: true, nullsFirst: false })
      .limit(600) as never,
  );
  return rows.map(toLibraryWord).map((w) => ({ id: w.id, lemma: w.lemma, pos: w.pos, cefr: w.cefr, meaningVi: w.meaningVi }));
}

function withChoices(step: SessionStep, target: ChoiceWord, pool: ChoiceWord[], seed: number): SessionStep {
  if (step.exercise !== "choice") return step;
  const wrong = pickDistractors(target, pool, 3, seed);
  const options = [target, ...wrong];
  const answer = seed % options.length;
  [options[0], options[answer]] = [options[answer], options[0]];
  const recognition = step.direction === "recognition";
  return {
    ...step,
    choices: options.map((o) => (recognition ? o.meaningVi ?? "" : o.lemma)),
    answer,
    cloze: recognition ? null : cloze(step.word.exampleEn, step.word.text, [...step.word.variants, ...(step.word.forms ?? [])]),
  };
}

/**
 * Builds the steps of a session.
 * kind "new": words without cards, saved first learned first (or the given ids) → intro + one step per direction.
 * kind "review": due cards, earliest first.
 */
export async function startSession(ctx: UserContext, input: { kind: "new" | "review"; userWordIds?: string[] }) {
  const settings = await readSrsSettings(ctx);
  const mine = await resolveMyWords(ctx);
  const library = await wordsByIds(mine.filter((w) => w.kind === "word" && w.contentRef).map((w) => w.contentRef!));
  const wordOf = (id: string): SessionWord | null => {
    const w = mine.find((m) => m.id === id);
    if (!w || w.missingMeaning) return null;
    const lib = w.kind === "word" && w.contentRef ? library.get(w.contentRef) : undefined;
    return {
      text: w.text, pos: lib?.pos ?? null, cefr: lib?.cefr ?? null, ipaUs: lib?.ipaUs ?? null, definitionEn: lib?.definitionEn ?? null,
      exampleEn: lib?.exampleEn ?? null, meaningVi: w.meaningVi, variants: lib?.variants ?? [],
      ...(lib?.hasEntry ? { hasEntry: true, forms: lib.forms, collocations: lib.collocations.slice(0, 3) } : {}),
    };
  };
  const limit = settings.batch === 0 ? Infinity : settings.batch;
  const steps: SessionStep[] = [];
  const canSentence = settings.exercises.includes("sentence") && aiAvailable();

  if (input.kind === "new") {
    const cards = await pageAll<{ user_word_id: string }>((a, b) => ctx.db.from("srs_cards").select("user_word_id").order("id").range(a, b) as never);
    const withCards = new Set(cards.map((c) => c.user_word_id));
    const ids = input.userWordIds?.length ? input.userWordIds : mine.filter((w) => !withCards.has(w.id)).map((w) => w.id);
    for (const id of ids) {
      if (withCards.has(id)) continue;
      const word = wordOf(id);
      if (!word) continue;
      if (steps.filter((s) => s.exercise === "intro").length >= limit) break;
      steps.push({ key: `${id}:intro`, userWordId: id, direction: null, exercise: "intro", isNew: true, word });
      for (const direction of directionsOf(settings.mode)) {
        const exercise = exerciseFor(direction, settings.exercises);
        if (exercise) steps.push({ key: `${id}:${direction}`, userWordId: id, direction, exercise, isNew: true, word });
      }
    }
  } else {
    const nowIso = new Date().toISOString();
    const due = await pageAll<{ user_word_id: string; direction: SrsDirection; due: string }>((a, b) =>
      ctx.db.from("srs_cards").select("user_word_id, direction, due").lte("due", nowIso).order("due").order("id").range(a, b) as never,
    );
    const directions = directionsOf(settings.mode);
    for (const card of due) {
      if (steps.length >= limit) break;
      if (!directions.includes(card.direction)) continue;
      const word = wordOf(card.user_word_id);
      if (!word) continue;
      const mastered = mine.find((m) => m.id === card.user_word_id)?.status === "mastered";
      const exercise = exerciseFor(card.direction, settings.exercises, { random: true, canSentence: canSentence && mastered });
      if (exercise) steps.push({ key: `${card.user_word_id}:${card.direction}`, userWordId: card.user_word_id, direction: card.direction, exercise, isNew: false, word });
    }
  }

  const libWords = [...library.values()];
  const pool = steps.some((s) => s.exercise === "choice") ? await distractorPool(libWords) : [];
  const withOptions = steps.map((s, i) => {
    const w = mine.find((m) => m.id === s.userWordId)!;
    const lib = w.contentRef ? library.get(w.contentRef) : undefined;
    const target: ChoiceWord = { id: lib?.id ?? w.id, lemma: s.word.text, pos: s.word.pos ?? "noun", cefr: s.word.cefr, meaningVi: s.word.meaningVi };
    return withChoices(s, target, pool, i * 31 + s.word.text.length);
  });
  return { sessionId: randomUUID(), settings, steps: withOptions };
}

/** Stores one answer: creates the card on first answer, schedules it with FSRS, logs it. */
export async function answerStep(
  ctx: UserContext,
  input: { userWordId: string; direction: SrsDirection; rating: SrsRating; exercise: Exercise; usedHint?: boolean; correct: boolean; sessionId?: string },
): Promise<{ nextDays: number }> {
  const now = new Date();
  const existing = check<({ id: string } & SrsCardState) | null>(
    await ctx.db
      .from("srs_cards")
      .select("id, state, due, stability, difficulty, elapsed_days, scheduled_days, reps, lapses, last_review")
      .eq("user_word_id", input.userWordId)
      .eq("direction", input.direction)
      .maybeSingle() as never,
  );
  const next = reviewCard(existing ?? newCardState(now), input.rating, now, Boolean(input.usedHint));
  const saved = check<{ id: string }>(
    await ctx.db
      .from("srs_cards")
      .upsert({ ...(existing ? { id: existing.id } : {}), user_id: ctx.userId, user_word_id: input.userWordId, direction: input.direction, ...next }, { onConflict: "user_word_id,direction" })
      .select("id")
      .single(),
  );
  check(
    await ctx.db.from("review_logs").insert({
      user_id: ctx.userId, card_id: saved.id, rating: ratingNumber[input.rating], exercise: input.exercise,
      used_hint: Boolean(input.usedHint), correct: input.correct, reviewed_at: now.toISOString(), session_id: input.sessionId ?? null,
    }),
  );
  return { nextDays: daysUntil(next, now) };
}

/** +25 XP once per session when at least 1 answer was given. */
export async function finishSession(ctx: UserContext, sessionId: string) {
  const answered = check<{ id: string }[]>(await ctx.db.from("review_logs").select("id").eq("session_id", sessionId).limit(1));
  if (!answered.length) return { xp: 0 };
  return (await awardXpOnce(ctx, "vocab_session", sessionId)) ? { xp: 25 } : { xp: 0 };
}

/** Count of items reviewed at least once (badges at 100 / 500 / 1000). */
export async function reviewedItemCount(ctx: UserContext): Promise<number> {
  const rows = await pageAll<{ user_word_id: string }>((a, b) => ctx.db.from("srs_cards").select("user_word_id").gt("reps", 0).order("id").range(a, b) as never);
  return new Set(rows.map((r) => r.user_word_id)).size;
}

/** "Đặt câu": AI checks the sentence → rating (all good → good, grammar error → hard, word not used → again). */
export async function checkSentence(ctx: UserContext, word: string, sentence: string) {
  const res = await askNow(sentenceCheck, { word, sentence: sentence.trim().slice(0, 300) }, ctx.userId);
  if (res.status !== "done") return { status: res.status } as const;
  const { usesWord, grammarOk, noteVi } = res.result;
  const rating: SrsRating = !usesWord ? "again" : grammarOk ? "good" : "hard";
  return { status: "done" as const, rating, noteVi };
}

export { masteryOf };
