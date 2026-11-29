import { listOf, type ListSpec } from "@exam-prep/shared";
import type { AttemptAnswers, ErrorReason } from "@exam-prep/shared";
import { getTestById } from "../content/tests-repo";
import { NotFoundError } from "../errors";
import { gradeQuestion } from "../scoring";
import { guessReason } from "../scoring/grade-test";
import type { UserContext } from "../user-context";
import { getAttempt } from "./service";

export type ErrorItem = {
  attemptId: string;
  testId: string;
  testTitle: string;
  skill: string;
  number: number;
  questionId: string;
  prompt: string;
  groupType: string;
  given: string;
  correct: string;
  reason: ErrorReason;
  /** True when the reason was guessed by the rules; false once the learner changed it. */
  auto: boolean;
  explanation: string | null;
  evidence: string | null;
  pairs: { question: string; passage: string }[];
  submittedAt: string;
  options: { key: string; text: string }[] | null;
};

const given = (value: unknown) => (Array.isArray(value) ? value.join(", ") : typeof value === "string" ? value : "");

/** Every wrong or blank question from the user's submitted attempts in the last `days` days, newest first. */
export async function readErrorLog({ db }: UserContext, days = 30): Promise<ErrorItem[]> {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const { data, error } = await db
    .from("attempts")
    .select("id, test_ref, content_version, skill, answers, parts, submitted_at")
    .eq("status", "submitted")
    .gte("submitted_at", since)
    .order("submitted_at", { ascending: false });
  if (error) throw error;

  const items: ErrorItem[] = [];
  for (const row of data ?? []) {
    if (!row.test_ref || !row.content_version) continue;
    const test = await getTestById(row.test_ref, row.content_version);
    if (!test) continue;
    const answers = (row.answers ?? {}) as AttemptAnswers;
    for (const section of test.body.sections) {
      if (row.parts.length && !row.parts.includes(section.partNumber)) continue;
      for (const group of section.groups)
        for (const q of group.questions) {
          const selectCount = q.selectCount ?? 1;
          const value = answers[q.id]?.value;
          const points = gradeQuestion({ answers: selectCount > 1 ? q.answers.map((a) => [a]) : [q.answers], wordLimit: group.wordLimit, selectCount }, value);
          if (points >= selectCount) continue;
          const choiceText = (key: string) => q.choices?.find((c) => c.key === key)?.text;
          const show = (v: unknown) => given(v).split(", ").filter(Boolean).map((k) => (choiceText(k) ? `${k}. ${choiceText(k)}` : k)).join(", ");
          items.push({
            attemptId: row.id,
            testId: row.test_ref,
            testTitle: test.title,
            skill: row.skill ?? test.skill,
            number: q.number,
            questionId: q.id,
            prompt: q.prompt,
            groupType: group.type,
            given: show(value),
            correct: show(q.answers),
            reason: guessReason(q, answers[q.id], { unknownWords: new Set() }),
            auto: !answers[q.id]?.reason,
            explanation: q.explanation ?? null,
            evidence: q.evidenceSpan?.text ?? null,
            pairs: q.paraphrasePairs ?? [],
            submittedAt: row.submitted_at!,
            options: group.options ?? null,
          });
        }
    }
  }
  return items;
}

/** The learner picks the reason herself ("Đổi"). `null` goes back to the rule-based guess. */
export async function setReason(ctx: UserContext, attemptId: string, questionId: string, reason: ErrorReason | null): Promise<void> {
  const attempt = await getAttempt(ctx, attemptId);
  if (attempt.status !== "submitted" || !(questionId in attempt.answers) && reason === null) throw new NotFoundError("Attempt not found");
  const answers = { ...attempt.answers, [questionId]: { ...attempt.answers[questionId] } };
  if (reason) answers[questionId].reason = reason;
  else delete answers[questionId].reason;
  const { error } = await ctx.db.from("attempts").update({ answers: answers as never }).eq("id", attemptId);
  if (error) throw error;
}

/** L16: newest first (the order `readErrorLog` returns), 10 per page; search the question, the answers and the test title; filters skill and reason. */
export const ERROR_LIST: ListSpec<ErrorItem> = {
  mode: "page",
  size: 10,
  text: (item) => `${item.prompt} ${item.given} ${item.correct} ${item.testTitle} ${item.groupType.replace(/_/g, " ")}`,
  filters: { skill: (item) => item.skill, reason: (item) => item.reason },
};

export async function errorLogPage(ctx: UserContext, raw: Record<string, string | undefined>) {
  const items = await readErrorLog(ctx, 30);
  return { items, list: listOf(items, raw, ERROR_LIST) };
}
