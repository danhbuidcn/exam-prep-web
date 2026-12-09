import Link from "next/link";
import { notFound } from "next/navigation";
import { getExamResult, getProfile } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, toLocale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

export async function ExamReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [profile, result] = await Promise.all([getProfile(), getExamResult(id).catch(() => null)]);
  if (!result) notFound();
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const skillName = (s: string) => tr(s === "listening" ? "ieltsListening" : "ieltsReading");
  const lowest = result.sections.find((s) => s.skill === result.lowest);
  const target = (profile.target_overall ?? null) as number | null;

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-3xl border bg-card p-6 text-center">
        <p className="text-xs font-bold tracking-wide text-muted-foreground">
          {tr("comboLR")} · {tr("examPartial")}
        </p>
        <p className="text-6xl font-bold">{result.overall !== null ? result.overall.toFixed(1) : "—"}</p>
        {result.overall === null && <p className="text-sm text-muted-foreground">{tr("examOverallNone")}</p>}
      </section>

      {lowest && lowest.band !== null && (
        <section className="space-y-3 rounded-3xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{tr("examNextStep")}</h2>
          <p>
            {fill(tr("examLowestLine"), { skill: skillName(lowest.skill), band: lowest.band.toFixed(1) })}
            {target ? ` · ${target.toFixed(1)}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/ielts/mock-tests?skill=${lowest.skill}`}
              className="inline-flex h-11 items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground"
            >
              {fill(tr("examPractice"), { skill: skillName(lowest.skill) })}
            </Link>
            <Link
              href={`/ielts/${lowest.skill}/${lowest.testId}/result?attempt=${lowest.attemptId}`}
              className="inline-flex h-11 items-center rounded-full border px-5 font-medium"
            >
              {tr("examReviewAnswers")}
            </Link>
            <Link href="/ielts/exam" className="inline-flex h-11 items-center rounded-full border px-5 font-medium">
              {tr("examAnother")}
            </Link>
          </div>
        </section>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {result.sections.map((s) => (
          <section
            key={s.attemptId}
            className={cn("space-y-2 rounded-2xl border bg-card p-4", s.skill === result.lowest && "border-primary")}
          >
            <p className="flex items-center justify-between font-semibold">
              {skillName(s.skill)}
              {s.skill === result.lowest && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary-text">{tr("examFocus")}</span>
              )}
            </p>
            <p className="text-sm text-muted-foreground">{fill(tr("examCorrect"), { a: s.raw ?? 0, b: s.max ?? 0 })}</p>
            <p className="text-2xl font-bold tabular-nums">
              {s.band !== null ? (s.isFloor ? `≤ ${s.band.toFixed(1)}` : s.band.toFixed(1)) : "—"}
            </p>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${((s.band ?? 0) / 9) * 100}%` }} />
            </div>
            <Link className="text-sm text-primary-text" href={`/ielts/${s.skill}/${s.testId}/result?attempt=${s.attemptId}`}>
              {tr("ieltsView")} →
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}
