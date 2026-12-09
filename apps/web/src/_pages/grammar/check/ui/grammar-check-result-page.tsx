import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { RoadFinish } from "@/components/road/road-finish";
import { roadNodeOf } from "@/components/road/road-node";
import { BackLink, PageHead, btnOutline, btnPrimary, card, type CheckResult } from "@/components/grammar/shared";
import { getLocale, getOr404 } from "@/components/grammar/server";
import { fill } from "@/lib/format";
import { t } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";

const dotClass = (d: boolean | null) => (d === true ? "bg-success" : d === false ? "bg-warning" : "bg-muted-foreground/30");

export async function GrammarCheckResultPage({ searchParams }: { searchParams: Promise<{ id?: string; from?: string; node?: string }> }) {
  const query = await searchParams;
  const { id } = query;
  const roadNode = roadNodeOf(query);
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) redirect("/ielts/grammar/check");
  const [locale, r] = await Promise.all([getLocale(), getOr404<CheckResult>(`/ielts/grammar/check/${id}`)]);
  const tr = (key: string) => t(locale, key);
  const tier = (code: string | null) => (code ? tr(`grammar.tier.${code}`) : "");
  const level = r.reachedTier && r.reachedTier !== r.startTier ? `${tier(r.startTier)} → ${tier(r.reachedTier)}` : tier(r.startTier);
  const tiles: [string, string | number][] = [
    ["grammar.tile.level", level],
    ["grammar.tile.correct", `${r.correct}/${r.total}`],
    ["grammar.tile.toFix", r.toFix],
    ["grammar.tile.mastered", r.mastered],
  ];
  const legend = (["ok", "bad", "na"] as const).map((k) => (
    <span key={k} className="inline-flex items-center gap-1.5">
      <i className={cn("inline-block size-3 rounded-full", dotClass(k === "ok" ? true : k === "bad" ? false : null))} />
      {tr(`grammar.dot.${k}`)}
    </span>
  ));

  return (
    <div className="space-y-3">
      {roadNode && (
        <section className={cn(card, "p-4 sm:px-5")}>
          <RoadFinish node={roadNode} locale={locale} title={tr("road.kind.grammar_check")} />
        </section>
      )}
      <PageHead
        title={tr("grammar.map")}
        action={
          <Link href="/ielts/grammar/check/run?restart=1" className={cn(btnOutline, "min-h-11 px-4 sm:min-h-10")}>
            {tr("grammar.redo")}
          </Link>
        }
      />
      <BackLink href="/ielts/grammar" label={tr("grammar.title")} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {tiles.map(([k, v]) => (
          <div key={k} className={cn(card, "flex min-w-0 flex-col gap-1 p-4")}>
            <span className="text-sm text-muted-foreground">{tr(k)}</span>
            <b className="break-words text-xl">{v}</b>
          </div>
        ))}
      </div>

      {r.start ? (
        <section className={cn(card, "flex flex-wrap items-center justify-between gap-3 border-primary p-4 sm:px-5")}>
          <div className="flex min-w-0 flex-col">
            <b>{tr("grammar.startHere")}</b>
            <span className="text-sm text-muted-foreground">
              {r.start.topicEn} · {fill(tr("grammar.lessonN"), { n: r.start.lessonSlug })} ·{" "}
              {locale === "vi" ? r.start.lessonVi : r.start.lessonEn}
            </span>
          </div>
          <Link href={`/ielts/grammar/${r.start.topicSlug}/${r.start.lessonSlug}`} className={cn(btnPrimary, "max-sm:w-full")}>
            {tr("grammar.studyThis")}
          </Link>
        </section>
      ) : (
        <section className={cn(card, "flex flex-wrap items-center justify-between gap-3 border-primary p-4 sm:px-5")}>
          <b>{tr("grammar.noGaps")}</b>
          <Link href="/ielts/grammar" className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">
            {tr("grammar.tryMixed")}
          </Link>
        </section>
      )}

      {r.topics.length > 0 && (
        <section className={cn(card, "p-4 sm:p-5")}>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <h2 className="text-lg font-semibold">{tr("grammar.byTopic")}</h2>
            <span className="flex flex-wrap gap-3 text-sm text-muted-foreground">{legend}</span>
          </div>
          <ul className="divide-y">
            {r.topics.map((x) => (
              <li key={x.slug} className="flex items-center justify-between gap-3 py-2.5">
                <Link href={`/ielts/grammar/${x.slug}`} className="min-w-0 hover:underline">
                  {x.name_en}
                </Link>
                <span className="flex shrink-0 gap-1.5">
                  {x.dots.map((d, i) => (
                    <i
                      key={i}
                      title={tr(`grammar.dot.${d === true ? "ok" : d === false ? "bad" : "na"}`)}
                      className={cn("inline-block size-3 rounded-full", dotClass(d))}
                    />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {r.answers.length > 0 && (
        <details className={cn(card, "group")}>
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 text-lg font-semibold sm:px-5 [&::-webkit-details-marker]:hidden">
            {fill(tr("grammar.answersN"), { n: r.answers.length })}
            <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden />
          </summary>
          <ul className="divide-y border-t px-4 sm:px-5">
            {r.answers.map((a, i) => (
              <li key={i} className="flex gap-3 py-3">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
                    a.correct ? "bg-success/15 text-success" : "bg-destructive/12 text-destructive",
                  )}
                >
                  {a.correct ? "✓" : "✕"}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5 break-words">
                  <span>{a.prompt}</span>
                  {!a.correct && (
                    <s className="text-sm text-destructive">
                      {a.choice === null ? tr("grammar.dontKnow") : `${"ABCD"[a.choice]}. ${a.options[a.choice] ?? ""}`}
                    </s>
                  )}
                  {a.answer >= 0 && (
                    <span className="text-sm text-muted-foreground">
                      {fill(tr("grammar.answerLine"), { a: `${"ABCD"[a.answer]}. ${a.options[a.answer] ?? ""}` })}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
