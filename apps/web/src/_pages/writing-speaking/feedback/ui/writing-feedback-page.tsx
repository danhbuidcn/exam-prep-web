import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink, BandCard, Criteria, Poller, StateCard, StrongFocus, TipBox, Towards, band } from "@/features/writing-speaking";
import { RewriteCards } from "./rewrite-cards";
import { sampleCards } from "../model/sample-cards";
import type { CardsView, WritingResultView } from "@/features/writing-speaking";
import { WritingDetail } from "./writing-detail";
import { card, chip, outlineBtn } from "@/features/writing-speaking";
import { RoadFinish } from "@/entities/learning-road";
import { roadNodeOf } from "@/entities/learning-road";
import { callApi, getProfile } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, toLocale, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

const CRITS = ["task", "coherence", "lexical", "grammar"] as const;
const SUBS: Record<string, string[]> = {
  task: ["addressing", "development", "position", "format"],
  coherence: ["organisation", "paragraphing", "linking"],
  lexical: ["range", "accuracy", "collocation"],
  grammar: ["range", "accuracy", "punctuation"],
};

function Essay({ text, locale }: { text: string; locale: Locale }) {
  return (
    <section className={card}>
      <h2 className="mb-2 font-semibold">{t(locale, "writingSpeaking.yourEssay")}</h2>
      <p className="whitespace-pre-line text-[15px] leading-7">{text}</p>
    </section>
  );
}

export async function WritingFeedbackPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ task?: string; tab?: string; from?: string; node?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const sample = id === "sample";
  if (!sample && !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [profile, data] = await Promise.all([
    getProfile(),
    sample
      ? callApi<{ writing: WritingResultView }>("GET", "/ielts/feedback/samples").then((s) => s.writing)
      : callApi<WritingResultView>("GET", `/ielts/writing/attempts/${id}/result`),
  ]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const roadNode = sample ? null : roadNodeOf(query);
  const whole = data.attempt.scope === "full";
  const picked =
    data.tasks.find((x) => String(x.task) === query.task) ?? data.tasks.find((x) => x.feedback) ?? data.tasks[data.tasks.length - 1];
  const pending = data.tasks.some((x) => x.state === "grading" || x.state === "quota" || x.state === "nokey");
  const fb = picked.feedback;
  const cards =
    fb && !sample ? await callApi<CardsView>("GET", `/ielts/feedback/${fb.id}/cards`) : fb ? sampleCards("writing", fb.result) : null;
  const weakest = fb ? CRITS.reduce((a, c) => (fb.result.bands[c] < fb.result.bands[a] ? c : a), "task" as (typeof CRITS)[number]) : null;

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {!sample && <Poller path={`/ielts/writing/attempts/${id}/refresh`} active={pending} />}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">{tr("writingSpeaking.wResultTitle")}</h1>
        {sample && <span className={cn(chip, "border-warning/40 text-warning")}>{tr("writingSpeaking.sample")}</span>}
      </div>
      <BackLink locale={locale} />
      {roadNode && <RoadFinish node={roadNode} locale={locale} title={tr(`road.kind.writing_t${picked.task}`)} className={card} />}

      {whole && (
        <section className={cn(card, "flex flex-wrap items-center gap-4")}>
          <div className="rounded-2xl bg-primary/10 px-5 py-3 text-primary-text">
            <small className="text-xs font-semibold tracking-wide uppercase">
              {tr("writingSpeaking.wholeTest")} · {tr("writingSpeaking.band")}
            </small>
            <b className="block text-4xl font-bold tabular-nums">{data.testBand !== null ? band(data.testBand) : "–"}</b>
          </div>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {data.tasks.map((x) => (
              <Link
                key={x.task}
                href={`?task=${x.task}`}
                scroll={false}
                aria-current={x === picked ? "true" : undefined}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm",
                  x === picked ? "border-primary bg-primary/10 font-semibold text-primary-text" : "hover:bg-muted",
                )}
              >
                Task {x.task} <b className="tabular-nums">{x.feedback ? band(x.feedback.overall) : "–"}</b>
              </Link>
            ))}
            <span className="text-xs text-muted-foreground">{tr("writingSpeaking.wholeFormula")}</span>
          </div>
        </section>
      )}

      {picked.state === "done" && fb ? (
        <>
          <BandCard
            label={fill(tr("writingSpeaking.taskN"), { n: picked.task })}
            value={fb.overall}
            locale={locale}
            chips={[
              `CEFR ${fb.result.cefr}`,
              fill(tr("writingSpeaking.words"), { n: fb.result.word_count }),
              whole ? tr("writingSpeaking.scopeFullChip") : fill(tr("writingSpeaking.scopeTaskChip"), { n: picked.task }),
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
            items={fb.result.improvement.map((i) => ({ title: i.title, detail: i.detail, priority: i.priority }))}
          />
          <WritingDetail key={picked.task} task={picked} locale={locale} initialTab={query.tab} />
          {cards && <RewriteCards data={cards} locale={locale} readOnly={sample} />}
          {weakest && <TipBox weakest={tr(`writingSpeaking.crit.${weakest}`)} locale={locale} />}
        </>
      ) : picked.state === "too_short" ? (
        <StateCard
          state="too_short"
          locale={locale}
          extra={
            <>
              <p className="text-sm text-muted-foreground">
                {fill(tr("writingSpeaking.shortHint"), { task: picked.task, floor: picked.task === 1 ? 75 : 125, n: picked.wordCount })}
              </p>
              <Link href={`/ielts/writing/${data.attempt.testId}?task=${picked.task}`} className={outlineBtn}>
                {tr("writingSpeaking.redo")}
              </Link>
            </>
          }
        />
      ) : picked.state === "empty" ? (
        <section className={cn(card, "text-center text-sm text-muted-foreground")}>
          {fill(tr("writingSpeaking.emptyTaskResult"), { n: picked.task })}
        </section>
      ) : (
        <>
          <StateCard
            state={picked.state as "grading" | "quota" | "nokey" | "failed"}
            reason={picked.failReason}
            locale={locale}
            regrade={{ path: `/ielts/writing/attempts/${id}/regrade`, body: { task: picked.task } }}
          />
          <Essay text={picked.text} locale={locale} />
        </>
      )}
    </div>
  );
}
