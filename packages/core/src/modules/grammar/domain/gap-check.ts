import { GRAMMAR_TIERS, nextTier, passesTier, type GrammarTier } from "../../study";
import { orderedLessons, type Catalog, type CheckRow } from "./grammar-catalog";

const CHOICE_LETTERS = "ABCD";

export function checkQuestions(catalog: Catalog, tier: GrammarTier) {
  const tierId = catalog.tiers.find((candidate) => candidate.code === tier)?.id;
  const lessons = orderedLessons(catalog).filter(
    (lesson) => catalog.topics.find((topic) => topic.id === lesson.topic_id)?.tier_id === tierId,
  );
  return lessons.flatMap((lesson) => {
    const question = catalog.exercises.find((exercise) => exercise.lesson_id === lesson.id && exercise.use_in_check);
    const topic = catalog.topics.find((candidate) => candidate.id === lesson.topic_id)!;
    return question
      ? [
          {
            id: question.id,
            prompt: question.prompt,
            options: question.options ?? [],
            lessonId: lesson.id,
            topicEn: topic.name_en,
            topicVi: topic.name_vi,
          },
        ]
      : [];
  });
}

export const tiersWithQuestions = (catalog: Catalog) => GRAMMAR_TIERS.filter((tier) => checkQuestions(catalog, tier).length > 0);

export function checkState(catalog: Catalog, row: CheckRow) {
  const tier = (row.reached_tier ?? row.start_tier) as GrammarTier;
  const questions = checkQuestions(catalog, tier);
  const answered = new Set(row.answers.map((answer) => answer.exerciseRef));
  const tierAnswers = row.answers.filter((answer) => questions.some((question) => question.id === answer.exerciseRef));
  const correct = tierAnswers.filter((answer) => answer.correct).length;
  const tierDone = questions.every((question) => answered.has(question.id));
  const following = nextTier(tier);
  const canContinue =
    tierDone && passesTier(correct, questions.length) && following !== null && checkQuestions(catalog, following).length > 0;
  return {
    id: row.id,
    tier,
    tiers: tiersWithQuestions(catalog),
    finished: Boolean(row.finished_at),
    questions: questions.map(({ lessonId: _lessonId, ...question }) => question),
    answered: tierAnswers.length,
    correct,
    tierDone,
    canContinue,
  };
}

export type CheckState = ReturnType<typeof checkState>;

export const isRightChoice = (choice: number | null, answer: string) => choice !== null && CHOICE_LETTERS[choice] === answer;
export const choiceIndex = (answer: string) => CHOICE_LETTERS.indexOf(answer);
