import Link from "next/link";
import { notFound } from "next/navigation";
import { cefrForBand, describeBand } from "@exam-prep/core/src/modules/mock-test/domain/scoring/bands";
import type { TestQuestion } from "@exam-prep/shared";
import { RoadFinish } from "@/entities/learning-road";
import { roadNodeOf } from "@/entities/learning-road";
import { Button } from "@/shared/ui";
import { Burst, Sprout } from "@/shared/ui";
import { getIeltsResult, getProfile } from "@/shared/server";
import { clock, fill } from "@/shared/lib";
import { t, toLocale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

type Search = { attempt?: string; filter?: string; part?: string; timeup?: string; from?: string; node?: string };

const DESC_KEY = {
  expert: "ieltsDescExpert",
  very_good: "ieltsDescVeryGood",
  good: "ieltsDescGood",
  competent: "ieltsDescCompetent",
  modest: "ieltsDescModest",
  limited: "ieltsDescLimited",
  extremely_limited: "ieltsDescExtremelyLimited",
  intermittent: "ieltsDescIntermittent",
} as const;
const XP = { listening: { full: 40, drill: 10 }, reading: { full: 55, drill: 15 } } as const;

const show = (value: unknown, blank: string) =>
  Array.isArray(value) ? (value.length ? value.join(", ") : blank) : typeof value === "string" && value.trim() ? value : blank;

export async function SkillResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ skill: string; id: string }>;
  searchParams: Promise<Search>;
}) {
  const { skill, id } = await params;
  const query = await searchParams;
  if ((skill !== "listening" && skill !== "reading") || !query.attempt) notFound();
  const [profile, result] = await Promise.all([getProfile(), getIeltsResult(query.attempt).catch(() => null)]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  if (!result || result.test.id !== id) {
    return <p className="py-24 text-center text-lg">{tr("ieltsNotFoundAttempt")}</p>;
  }

  const { attempt, test, parts, questions } = result;
  const roadNode = roadNodeOf(query);
  const full = attempt.parts.length === 0;
  const onlyWrong = query.filter === "wrong";
  const partFilter = Number(query.part) || null;
  const scoreOf = new Map(questions.map((q) => [q.id, q]));
  const xp = attempt.band_pending ? 0 : XP[skill][full ? "full" : "drill"];
  const band = attempt.band;
  const good = (attempt.raw_score ?? 0) >= (attempt.max_score ?? 0) * 0.6;
  const hrefWith = (over: Partial<Search>) => {
    const next = new URLSearchParams({
      attempt: attempt.id,
      ...(roadNode ? { from: "road", node: roadNode } : {}),
      ...(onlyWrong ? { filter: "wrong" } : {}),
      ...(partFilter ? { part: String(partFilter) } : {}),
    });
    for (const [k, v] of Object.entries(over)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    return `/ielts/${skill}/${id}/result?${next}`;
  };
  const pill = (active: boolean) =>
    cn("rounded-full px-4 py-2 text-sm font-medium", active ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground");

  const sections = test.body.sections.filter((s) => !attempt.parts.length || attempt.parts.includes(s.partNumber));
  const partName = (n: number) => fill(tr(skill === "listening" ? "ieltsPartLabel" : "ieltsPassageLabel"), { n });

  return (
    <div className="space-y-8">
      <section className="relative flex flex-col items-center space-y-4 overflow-hidden rounded-[var(--radius-hero)] border bg-card p-6 text-center shadow-card">
        {good && <Burst />}
        <Sprout size={96} tone={good ? "ok" : "warn"} />
        <h1 className="text-2xl font-bold">{tr(good ? "ieltsResultGreat" : "ieltsResultAlmost")}</h1>
        <p className="text-sm text-muted-foreground">{test.title}</p>
        {band !== null ? (
          <>
            <p className="text-6xl font-bold tabular-nums">
              {attempt.band_is_floor ? fill(tr("ieltsBandFloor"), { band: band.toFixed(1) }) : band.toFixed(1)}
            </p>
            <p className="text-muted-foreground">
              {fill(tr("ieltsCefr"), { cefr: cefrForBand(band) })} · {tr(DESC_KEY[describeBand(band)])}
            </p>
          </>
        ) : (
          <p className="text-6xl font-bold tabular-nums">
            {fill(tr("ieltsResultScore"), { a: attempt.raw_score ?? 0, b: attempt.max_score ?? 0 })}
          </p>
        )}
        {band !== null && (
          <p className="tabular-nums">{fill(tr("ieltsResultScore"), { a: attempt.raw_score ?? 0, b: attempt.max_score ?? 0 })}</p>
        )}
        {attempt.band_pending && (
          <p role="note" className="mx-auto max-w-md rounded-xl bg-warning/15 p-3 text-sm">
            {tr("ieltsBandPending")}
          </p>
        )}
        {query.timeup && <p className="text-sm text-muted-foreground">{tr("ieltsTimeUp")}</p>}
        {(xp > 0 || attempt.elapsed_seconds) && (
          <div className="flex justify-center gap-3">
            {xp > 0 && (
              <span className="rounded-2xl border bg-background px-5 py-2 text-lg font-bold tabular-nums text-primary-text">
                {fill(tr("ieltsXp"), { n: xp })}
              </span>
            )}
            {attempt.elapsed_seconds ? (
              <span className="rounded-2xl border bg-background px-5 py-2 text-lg font-bold tabular-nums">
                {clock(attempt.elapsed_seconds)}
              </span>
            ) : null}
          </div>
        )}
        {parts.length > 1 && (
          <ul className="flex flex-wrap justify-center gap-2">
            {parts.map((p) => (
              <li key={p.partNumber} className="rounded-full bg-muted px-3 py-1 text-sm tabular-nums">
                {partName(p.partNumber)} · {p.score}/{p.max}
              </li>
            ))}
          </ul>
        )}
        {roadNode ? (
          <div className="flex flex-col items-center gap-3 pt-2">
            <RoadFinish node={roadNode} locale={locale} title={test.title} />
            <Button variant="outline" nativeButton={false} render={<Link href={`/ielts/${skill}/${id}`} />}>
              {tr("ieltsRetry")}
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Button variant="outline" nativeButton={false} render={<Link href="/ielts/mock-tests" />}>
              {tr("ieltsBackToList")}
            </Button>
            <Button size="lg" className="h-[52px] px-8" nativeButton={false} render={<Link href={`/ielts/${skill}/${id}`} />}>
              {tr("ieltsRetry")}
            </Button>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1 rounded-full bg-muted p-1">
            <Link href={hrefWith({ filter: undefined })} className={pill(!onlyWrong)}>
              {tr("ieltsAll")}
            </Link>
            <Link href={hrefWith({ filter: "wrong" })} className={pill(onlyWrong)}>
              {tr("ieltsWrong")}
            </Link>
          </div>
          {sections.length > 1 && (
            <div className="flex gap-1 rounded-full bg-muted p-1">
              <Link href={hrefWith({ part: undefined })} className={pill(!partFilter)}>
                {tr("ieltsAll")}
              </Link>
              {sections.map((s) => (
                <Link key={s.partNumber} href={hrefWith({ part: String(s.partNumber) })} className={pill(partFilter === s.partNumber)}>
                  {s.partNumber}
                </Link>
              ))}
            </div>
          )}
        </div>

        <ol className="space-y-3">
          {sections
            .filter((s) => !partFilter || s.partNumber === partFilter)
            .flatMap((section) =>
              section.groups.flatMap((g) =>
                g.questions.map((q: TestQuestion) => {
                  const score = scoreOf.get(q.id)!;
                  const ok = score.points === score.max;
                  if (onlyWrong && ok) return null;
                  const given = attempt.answers[q.id]?.value;
                  return (
                    <li
                      key={q.id}
                      className={cn("space-y-2 rounded-2xl border bg-card p-4", ok ? "border-success/40" : "border-destructive/40")}
                    >
                      <p className="flex gap-3">
                        <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-primary/10 px-2 text-sm font-semibold tabular-nums text-primary-text">
                          {q.number}
                        </span>
                        <span>{q.prompt}</span>
                      </p>
                      <p className="text-sm">
                        <span className="text-muted-foreground">{tr("ieltsYourAnswer")}: </span>
                        <span className={ok ? "font-medium text-success" : "font-medium text-destructive"}>
                          {show(given, tr("ieltsBlank"))}
                        </span>
                        {!ok && (
                          <>
                            <span className="ml-4 text-muted-foreground">{tr("ieltsCorrectAnswer")}: </span>
                            <span className="font-medium text-success">{q.answers.join(" / ")}</span>
                          </>
                        )}
                      </p>
                      {q.explanation && (
                        <details className="text-sm">
                          <summary className="cursor-pointer text-primary-text">{tr("ieltsWhy")}</summary>
                          <p className="mt-2 text-muted-foreground">{q.explanation}</p>
                          {q.evidenceSpan && (
                            <p className="mt-2">
                              <span className="text-muted-foreground">{tr("ieltsShowEvidence")}: </span>
                              <mark className="rounded bg-hl-green px-1 text-foreground">{q.evidenceSpan.text}</mark>
                            </p>
                          )}
                        </details>
                      )}
                    </li>
                  );
                }),
              ),
            )}
        </ol>
      </section>
    </div>
  );
}
