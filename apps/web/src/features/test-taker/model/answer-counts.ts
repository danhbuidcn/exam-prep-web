import type { AttemptAnswer, TestQuestion } from "@exam-prep/shared";

export const numbersOf = (q: TestQuestion) => Array.from({ length: q.selectCount ?? 1 }, (_, i) => q.number + i);

export const filled = (q: TestQuestion, a?: AttemptAnswer) =>
  Array.isArray(a?.value) ? Math.min(a.value.length, q.selectCount ?? 1) : typeof a?.value === "string" && a.value.trim() ? 1 : 0;
