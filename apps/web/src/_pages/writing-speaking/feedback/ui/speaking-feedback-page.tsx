import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink, BandCard, Criteria, Poller, StateCard, StrongFocus, TipBox, Towards } from "@/features/writing-speaking";
import { RewriteCards } from "./rewrite-cards";
import { sampleCards } from "../model/sample-cards";
import { SpeakingDetail } from "./speaking-detail";
import type { CardsView, SpeakingResultView } from "@/features/writing-speaking";
import { card, chip, outlineBtn } from "@/features/writing-speaking";
import { RoadFinish } from "@/entities/learning-road";
import { roadNodeOf } from "@/entities/learning-road";
import { callApi, getProfile } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, toLocale, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

const CRITS = ["fluency", "lexical", "grammar", "pronunciation"] as const;
const SUBS: Record<string, string[]> = {
  fluency: ["fluency", "cohesion", "development"],
  lexical: ["range", "accuracy", "collocation"],
  grammar: ["range", "accuracy"],
  pronunciation: ["sounds", "stress_rhythm", "intonation"],
};

function Answers({ data, locale }: { data: SpeakingResultView; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <section className={cn(card, "space-y-2")}>
      {data.answers.map((a) => (
        <div key={a.index} className="flex flex-wrap items-start justify-between gap-2 border-b py-2 last:border-0">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              {fill(tr("writingSpeaking.partN"), { n: a.part })} · {fill(tr("writingSpeaking.answerN"), { n: a.index + 1 })}
            </p>
            <p className="font-medium">{a.question}</p>
            {a.transcript && <p className="text-sm text-muted-foreground">{a.transcript}</p>}
          </div>
          {a.status !== "transcribed" && (
            <span className={cn(chip, "bg-muted text-muted-foreground")}>{tr(`writingSpeaking.status.${a.status}`)}</span>
          )}
        </div>
      ))}
    </section>
  );
}

export async function SpeakingFeedbackPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; clean?: string; from?: string; node?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const sample = id === "sample";
  if (!sample && !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [profile, data] = await Promise.all([
    getProfile(),
    sample
      ? callApi<{ speaking: SpeakingResultView }>("GET", "/ielts/feedback/samples").then((s) => s.speaking)
      : callApi<SpeakingResultView>("GET", `/ielts/speaking/attempts/${id}/result`),
  ]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const roadNode = sample ? null : roadNodeOf(query);
  const fb = data.feedback;
  const pending = ["grading", "quota", "nokey", "waiting_whisper"].includes(data.state);
  const cards =
    fb && !sample ? await callApi<CardsView>("GET", `/ielts/feedback/${fb.id}/cards`) : fb ? sampleCards("speaking", fb.result) : null;
  const weakest = fb
    ? CRITS.reduce((a, c) => (fb.result.bands[c] < fb.result.bands[a] ? c : a), "fluency" as (typeof CRITS)[number])
    : null;
  const gradedParts = fb ? fb.result.parts_graded.length : 0;
  const redoP2 =
    data.attempt.kind === "test" && data.answers.some((a) => a.part === 2 && a.status !== "transcribed") && data.attempt.testId;

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {!sample && <Poller path={`/ielts/speaking/attempts/${id}/refresh`} active={pending} />}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">{tr("writingSpeaking.sResultTitle")}</h1>
        {sample && <span className={cn(chip, "border-warning/40 text-warning")}>{tr("writingSpeaking.sample")}</span>}
      </div>
      <BackLink locale={locale} />
      {roadNode && <RoadFinish node={roadNode} locale={locale} title={tr("road.kind.speaking")} className={card} />}
      {data.state === "done" && fb ? (
        <>
          <BandCard
            label={
              data.attempt.kind === "impromptu"
                ? "Impromptu"
                : data.attempt.parts.length === 3
                  ? tr("writingSpeaking.wholeTest")
                  : data.attempt.parts.map((p) => `Part ${p}`).join(" · ")
            }
            value={fb.overall}
            locale={locale}
            chips={[
              `CEFR ${fb.result.cefr}`,
              fill(tr("writingSpeaking.partsGraded"), { a: gradedParts, b: data.attempt.parts.length }),
              ...(fb.result.pronunciation_basis === "transcript" ? [tr("writingSpeaking.estimated")] : []),
            ]}
            cells={CRITS.map((c) => [tr(`writingSpeaking.short.${c}`), fb.result.bands[c]] as [string, number])}
          />
          <StrongFocus strengths={fb.result.strengths} focus={fb.result.focus_next} locale={locale} />
          <Criteria
            locale={locale}
            items={CRITS.map((c) => ({
              key: c,
              band: fb.result.bands[c],
              comment: fb.result.criteria_comments[c],
              subs: SUBS[c]
                .map((s) => [s, (fb.result.sub_scores as Record<string, Record<string, number>>)[c]?.[s]] as [string, number])
                .filter(([, v]) => typeof v === "number"),
            }))}
          />
          <Towards
            overall={fb.overall}
            locale={locale}
            items={fb.result.improvement.map((i) => ({ title: i.title, detail: i.points.join(" "), priority: i.priority }))}
          />
          <SpeakingDetail data={data} locale={locale} initialTab={query.tab} clean={query.clean === "1"} />
          {redoP2 && (
            <Link href={`/ielts/speaking/${data.attempt.testId}?parts=2`} className={outlineBtn}>
              {tr("writingSpeaking.recordAgain")} · Part 2
            </Link>
          )}
          {cards && <RewriteCards data={cards} locale={locale} readOnly={sample} />}
          {weakest && <TipBox weakest={tr(`writingSpeaking.crit.${weakest}`)} locale={locale} />}
        </>
      ) : (
        <>
          {data.state !== "recording" && (
            <StateCard
              state={data.state as "grading" | "quota" | "nokey" | "failed" | "waiting_whisper" | "none"}
              reason={data.failReason}
              locale={locale}
              regrade={{ path: `/ielts/speaking/attempts/${id}/regrade` }}
            />
          )}
          <Answers data={data} locale={locale} />
        </>
      )}
    </div>
  );
}
