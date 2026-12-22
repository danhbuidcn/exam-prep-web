import { randomUUID } from "node:crypto";
import type { VocabularyPorts } from "../vocabulary-ports";
import { daysUntil, newCardState, ratingNumber, reviewCard, type ChoiceWord, type SrsDirection, type SrsRating } from "../../../study";
import { toLibraryWord, type LibraryWord } from "../../domain/library-word";
import { directionsOf, exerciseFor, withChoices, type Exercise, type SessionStep, type SessionWord } from "../../domain/srs-session";
import { resolveMyWords, wordsByIds } from "../vocab/my-words";
import { readSrsSettings } from "./settings";

const SESSION_XP = 25;
const SENTENCE_CHARS = 300;
const DISTRACTOR_POOL_POS = "noun";

async function distractorPool(ports: VocabularyPorts, words: LibraryWord[]): Promise<ChoiceWord[]> {
  const pos = [...new Set(words.map((word) => word.pos).filter(Boolean))];
  const rows = await ports.library.distractors(pos.length ? pos : [DISTRACTOR_POOL_POS]);
  return rows
    .map(toLibraryWord)
    .map((word) => ({ id: word.id, lemma: word.lemma, pos: word.pos, cefr: word.cefr, meaningVi: word.meaningVi }));
}

export async function startSession(ports: VocabularyPorts, input: { kind: "new" | "review"; userWordIds?: string[] }) {
  const settings = await readSrsSettings(ports);
  const mine = await resolveMyWords(ports);
  const library = await wordsByIds(
    ports.library,
    mine.filter((w) => w.kind === "word" && w.contentRef).map((w) => w.contentRef!),
  );
  const wordOf = (id: string): SessionWord | null => {
    const w = mine.find((m) => m.id === id);
    if (!w || w.missingMeaning) return null;
    const lib = w.kind === "word" && w.contentRef ? library.get(w.contentRef) : undefined;
    return {
      text: w.text,
      pos: lib?.pos ?? null,
      cefr: lib?.cefr ?? null,
      ipaUs: lib?.ipaUs ?? null,
      definitionEn: lib?.definitionEn ?? null,
      exampleEn: lib?.exampleEn ?? null,
      meaningVi: w.meaningVi,
      variants: lib?.variants ?? [],
      ...(lib?.hasEntry ? { hasEntry: true, forms: lib.forms, collocations: lib.collocations.slice(0, 3) } : {}),
    };
  };
  const limit = settings.batch === 0 ? Infinity : settings.batch;
  const steps: SessionStep[] = [];
  const canSentence = settings.exercises.includes("sentence") && (await ports.ai.available());

  if (input.kind === "new") {
    const cards = await ports.srs.cards();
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
    const due = await ports.srs.dueCards(ports.now().toISOString());
    const directions = directionsOf(settings.mode);
    for (const card of due) {
      if (steps.length >= limit) break;
      if (!directions.includes(card.direction)) continue;
      const word = wordOf(card.user_word_id);
      if (!word) continue;
      const mastered = mine.find((m) => m.id === card.user_word_id)?.status === "mastered";
      const exercise = exerciseFor(card.direction, settings.exercises, { random: true, canSentence: canSentence && mastered });
      if (exercise)
        steps.push({
          key: `${card.user_word_id}:${card.direction}`,
          userWordId: card.user_word_id,
          direction: card.direction,
          exercise,
          isNew: false,
          word,
        });
    }
  }

  const libWords = [...library.values()];
  const pool = steps.some((s) => s.exercise === "choice") ? await distractorPool(ports, libWords) : [];
  const withOptions = steps.map((s, i) => {
    const w = mine.find((m) => m.id === s.userWordId)!;
    const lib = w.contentRef ? library.get(w.contentRef) : undefined;
    const target: ChoiceWord = {
      id: lib?.id ?? w.id,
      lemma: s.word.text,
      pos: s.word.pos ?? "noun",
      cefr: s.word.cefr,
      meaningVi: s.word.meaningVi,
    };
    return withChoices(s, target, pool, i * 31 + s.word.text.length);
  });
  return { sessionId: randomUUID(), settings, steps: withOptions };
}

export async function answerStep(
  ports: VocabularyPorts,
  input: {
    userWordId: string;
    direction: SrsDirection;
    rating: SrsRating;
    exercise: Exercise;
    usedHint?: boolean;
    correct: boolean;
    sessionId?: string;
  },
): Promise<{ nextDays: number }> {
  const now = ports.now();
  const existing = await ports.srs.card(input.userWordId, input.direction);
  const next = reviewCard(existing ?? newCardState(now), input.rating, now, Boolean(input.usedHint));
  const cardId = await ports.srs.saveCard(ports.userId, {
    ...(existing ? { id: existing.id } : {}),
    user_word_id: input.userWordId,
    direction: input.direction,
    ...next,
  });
  await ports.srs.addLog(ports.userId, {
    card_id: cardId,
    rating: ratingNumber[input.rating],
    exercise: input.exercise,
    used_hint: Boolean(input.usedHint),
    correct: input.correct,
    reviewed_at: now.toISOString(),
    session_id: input.sessionId ?? null,
  });
  return { nextDays: daysUntil(next, now) };
}

export async function finishSession(ports: VocabularyPorts, sessionId: string) {
  if (!(await ports.srs.sessionAnswered(sessionId))) return { xp: 0 };
  return (await ports.xp.awardSessionOnce(sessionId)) ? { xp: SESSION_XP } : { xp: 0 };
}

export async function reviewedItemCount(ports: VocabularyPorts): Promise<number> {
  return new Set(await ports.srs.reviewedWordIds()).size;
}

export async function checkSentence(ports: VocabularyPorts, word: string, sentence: string) {
  const res = await ports.ai.checkSentence(word, sentence.trim().slice(0, SENTENCE_CHARS));
  if (res.status !== "done") return { status: res.status } as const;
  const { usesWord, grammarOk, noteVi } = res.result;
  const rating: SrsRating = !usesWord ? "again" : grammarOk ? "good" : "hard";
  return { status: "done" as const, rating, noteVi };
}
