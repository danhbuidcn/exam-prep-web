"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { s3Action } from "@/app/(app)/ielts/s3-actions";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { btnGhost, btnOutline, btnPrimary, card } from "./shared";

/** "Luyện bài này · N câu": Bắt đầu / Tiếp tục · Câu n/N / Xem lại đáp án + Làm lại. */
export function PracticeBox({
  locale, lessonId, base, questions, at, done, correct, counts,
}: {
  locale: Locale; lessonId: string; base: string; questions: number; at: number; done: boolean; correct: number; counts: string;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const practice = `${base}/practice`;
  // "Làm lại" goes there after a server call: warm it up so the click does not wait for the page too.
  useEffect(() => router.prefetch(practice), [router, practice]);

  const reset = async () => {
    setBusy(true);
    try {
      await s3Action("DELETE", `/ielts/grammar/progress/${lessonId}`);
      router.push(practice);
    } catch {
      setBusy(false);
    }
  };

  if (!questions) return null;
  return (
    <section className={cn(card, "flex flex-wrap items-center justify-between gap-3 border-primary/30 bg-primary/8 p-4 sm:px-5")}>
      <div className="flex min-w-0 flex-col">
        <b>{fill(tr("grammar.practiceN"), { n: questions })}</b>
        <span className="text-sm text-muted-foreground">{done ? fill(tr("grammar.score"), { x: correct, n: questions }) : counts}</span>
      </div>
      <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
        {done ? (
          <>
            <Link href={practice} className={btnPrimary}>{tr("grammar.review")}</Link>
            <button type="button" disabled={busy} onClick={reset} className={btnOutline}>{tr("grammar.redo")}</button>
          </>
        ) : at > 0 ? (
          <>
            <Link href={practice} className={btnPrimary}>{fill(tr("grammar.continueAt"), { n: Math.min(at + 1, questions), total: questions })}</Link>
            <button type="button" disabled={busy} onClick={reset} className={btnGhost}>{tr("grammar.restart")}</button>
          </>
        ) : (
          <Link href={practice} className={btnPrimary}>{tr("grammar.start")}</Link>
        )}
      </div>
    </section>
  );
}
