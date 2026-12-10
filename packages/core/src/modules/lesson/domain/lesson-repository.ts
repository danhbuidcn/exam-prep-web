export type LessonCheckResult = { ok: boolean; feedback_vi: string; better: string };

export type LessonXpAwarder = { awardLessonOnce(code: string): Promise<number> };
