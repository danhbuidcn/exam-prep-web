import { AppError } from "@exam-prep/shared";
import { nextTier, startTier } from "../../study";
import { checkState, choiceIndex, isRightChoice } from "../domain/gap-check";
import { checkResults, orderedLessons, type CheckRow } from "../domain/grammar-catalog";
import type { GrammarPorts } from "./grammar-ports";

async function ownCheck(ports: GrammarPorts, id: string): Promise<CheckRow> {
  const row = await ports.checks.find(id);
  if (!row) throw new AppError("check_not_found");
  return row;
}

export async function startGrammarCheck(ports: GrammarPorts, options: { restart?: boolean } = {}) {
  const catalog = await ports.content.catalog();
  const open = await ports.checks.latest(false);
  if (open && !open.finished_at && !options.restart) return checkState(catalog, open);
  if (open && !open.finished_at) await ports.checks.update(open.id, { finished_at: ports.now().toISOString() });
  const row = await ports.checks.create(ports.userId, startTier(await ports.learner.currentBand(ports.userId)));
  return checkState(catalog, row);
}

export async function answerGrammarCheck(ports: GrammarPorts, id: string, exerciseRef: string, choice: number | null) {
  const catalog = await ports.content.catalog();
  const row = await ownCheck(ports, id);
  if (row.finished_at) throw new AppError("check_already_finished");
  const exercise = catalog.exercises.find((candidate) => candidate.id === exerciseRef && candidate.use_in_check);
  if (!exercise) throw new AppError("question_not_found");
  const correct = isRightChoice(choice, exercise.answers[0]);
  const answers = [...row.answers.filter((answer) => answer.exerciseRef !== exerciseRef), { exerciseRef, choice, correct }];
  const state = checkState(catalog, { ...row, answers });
  const finishedAt = state.tierDone && !state.canContinue ? ports.now().toISOString() : null;
  await ports.checks.update(id, { answers, ...(finishedAt ? { finished_at: finishedAt } : {}) });
  return checkState(catalog, { ...row, answers, finished_at: finishedAt });
}

export async function continueGrammarCheck(ports: GrammarPorts, id: string, goOn: boolean) {
  const catalog = await ports.content.catalog();
  const row = await ownCheck(ports, id);
  const state = checkState(catalog, row);
  if (goOn && state.canContinue) {
    const tier = nextTier(state.tier)!;
    await ports.checks.update(id, { reached_tier: tier });
    return checkState(catalog, { ...row, reached_tier: tier });
  }
  const finishedAt = row.finished_at ?? ports.now().toISOString();
  await ports.checks.update(id, { finished_at: finishedAt });
  return checkState(catalog, { ...row, finished_at: finishedAt });
}

export async function grammarCheckResult(ports: GrammarPorts, id: string) {
  const catalog = await ports.content.catalog();
  const row = await ownCheck(ports, id);
  const results = checkResults(catalog, row);
  const lessons = orderedLessons(catalog);
  const topics = catalog.topics
    .map((topic) => ({
      slug: topic.slug,
      name_en: topic.name_en,
      name_vi: topic.name_vi,
      dots: lessons.filter((lesson) => lesson.topic_id === topic.id).map((lesson) => results.get(lesson.id) ?? null),
    }))
    .filter((topic) => topic.dots.some((dot) => dot !== null));
  const firstGap = lessons.find((lesson) => results.get(lesson.id) === false);
  const gapTopic = firstGap && catalog.topics.find((topic) => topic.id === firstGap.topic_id)!;
  const questionOf = new Map(catalog.exercises.filter((exercise) => exercise.use_in_check).map((exercise) => [exercise.id, exercise]));
  return {
    id: row.id,
    startTier: row.start_tier,
    reachedTier: row.reached_tier,
    correct: row.answers.filter((answer) => answer.correct).length,
    total: row.answers.length,
    toFix: [...results.values()].filter((right) => !right).length,
    mastered: topics.filter((topic) => topic.dots.length > 0 && topic.dots.every((dot) => dot === true)).length,
    start:
      firstGap && gapTopic
        ? {
            topicSlug: gapTopic.slug,
            topicEn: gapTopic.name_en,
            topicVi: gapTopic.name_vi,
            lessonSlug: firstGap.slug,
            lessonEn: firstGap.name_en,
            lessonVi: firstGap.name_vi,
          }
        : null,
    topics,
    answers: row.answers.map((answer) => {
      const question = questionOf.get(answer.exerciseRef);
      return {
        prompt: question?.prompt ?? "",
        options: question?.options ?? [],
        choice: answer.choice,
        answer: question ? choiceIndex(question.answers[0]) : -1,
        correct: answer.correct,
      };
    }),
  };
}
