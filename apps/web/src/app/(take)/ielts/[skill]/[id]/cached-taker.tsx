"use client";

import { useEffect, useState } from "react";
import type { AttemptRow, TestRow } from "@exam-prep/core";
import { TakeSkeleton } from "@/components/take/take-skeleton";
import { readCache, writeCache } from "@/lib/content-cache";
import { t, type Locale } from "@/lib/i18n";
import { getAttemptTestAction } from "./actions";
import { Taker, type ExamInfo } from "./taker";

/** Keeps the answer-free test in the browser: the 2nd time it opens at once, then a background fetch refreshes the copy. */
export function CachedTaker({ attempt, locale, exam, skill, roadNode }: { attempt: AttemptRow; locale: Locale; exam?: ExamInfo; skill?: string; roadNode?: string | null }) {
  // With instant feedback the API sends answers: never cache that copy, never show a cached one.
  const reveal = attempt.feedback_mode === "instant" && attempt.mode !== "exam";
  const [test, setTest] = useState<TestRow | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    const cached = !reveal && attempt.test_ref ? readCache<TestRow>("ielts-test", attempt.test_ref, attempt.content_version ?? 0) : null;
    if (cached) setTest(cached);
    // A cached test never changes for its id + version, so there is nothing to refresh: fetch only on a miss.
    if (!cached)
      void getAttemptTestAction(attempt.id).then((fresh) => {
        if (!live) return;
        if (!fresh) return setFailed(true);
        if (!reveal && attempt.test_ref) writeCache("ielts-test", attempt.test_ref, attempt.content_version ?? 0, fresh);
        setTest(fresh);
      });
    return () => {
      live = false;
    };
  }, [attempt.id, attempt.test_ref, attempt.content_version, reveal]);

  if (test && skill && test.skill !== skill) return <p className="p-6 text-sm text-muted-foreground">{t(locale, "vocab.loadError")}</p>;
  if (test) return <Taker attempt={attempt} test={test} locale={locale} exam={exam} roadNode={roadNode} />;
  if (!failed) return <TakeSkeleton />;
  return <p className="flex min-h-screen items-center justify-center p-6 text-sm text-muted-foreground">{t(locale, "vocab.loadError")}</p>;
}
