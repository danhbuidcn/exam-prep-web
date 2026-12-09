"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ListResult } from "@exam-prep/shared";
import { s3Action } from "@/shared/api";
import { ListFrame, type ListFilterDef } from "@/components/list/list-frame";
import { LoadMoreFooter, useLoadMore } from "@/components/list/load-more";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { answerText, btnOutline, btnPrimary, card, lessonHref, type Lang, type Mistake } from "@/components/grammar/shared";

const PAGE = 30;

export type MistakePage = ListResult<Mistake> & {
  totalAll: number;
  lessonCounts: Record<string, number>;
  topics: { slug: string; en: string; vi: string }[];
  explainLang: Lang;
};

export function MistakeList({ page, locale }: { page: MistakePage; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const search = useSearchParams();
  const more = useLoadMore(page.items, async (offset) => {
    const params = new URLSearchParams(search.toString());
    params.set("offset", String(offset));
    return (await s3Action<MistakePage>("GET", `/ielts/grammar/mistake-list?${params}`)).items;
  });
  const items = more.items;
  const groups: { lessonId: string; first: Mistake; list: Mistake[] }[] = [];
  for (const m of items) {
    const g = groups.find((x) => x.lessonId === m.lessonId);
    if (g) g.list.push(m);
    else groups.push({ lessonId: m.lessonId, first: m, list: [m] });
  }
  const explainLang = page.explainLang;
  const ok = tr("grammar.alreadyCorrect");
  const filters: ListFilterDef[] = [
    { key: "topic", label: tr("list.f.topic"), options: page.topics.map((x) => ({ value: x.slug, label: locale === "vi" ? x.vi : x.en })) },
  ];

  return (
    <>
      <section className={cn(card, "flex flex-wrap items-center justify-between gap-3 border-primary/30 bg-primary/8 p-4 sm:px-5")}>
        <b>{fill(tr("grammar.stillWrong"), { n: page.totalAll })}</b>
        <Link href="/ielts/grammar/mistakes/practice" className={cn(btnPrimary, "max-sm:w-full")}>
          {fill(tr("grammar.practiceAll"), { n: page.totalAll })}
        </Link>
      </section>
      <ListFrame
        locale={locale}
        placeholder={tr("list.search.mistakes")}
        filters={filters}
        facets={page.facets}
        state={{ q: page.q, filters: page.filters, page: 1, size: PAGE }}
        total={page.total}
        defaultSize={PAGE}
        footer={
          <LoadMoreFooter
            shown={items.length}
            total={page.total}
            batch={PAGE}
            pending={more.pending}
            failed={more.failed}
            onMore={more.more}
            locale={locale}
          />
        }
      >
        {groups.map(({ lessonId, first, list }) => {
          const head =
            first.lessonKind === "set"
              ? `${tr("grammar.sets")} › ${first.lessonEn}`
              : `${first.topicEn ?? ""} › ${fill(tr("grammar.lessonN"), { n: first.lessonSlug })} · ${locale === "vi" ? first.lessonVi : first.lessonEn}`;
          return (
            <section key={lessonId} className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="min-w-0 font-semibold">{head}</h2>
                <Link
                  href={`${lessonHref(first.topicSlug, first.lessonSlug, first.lessonKind, lessonId)}/practice?mistakes=1`}
                  className={cn(btnOutline, "min-h-11 px-4 sm:min-h-10")}
                >
                  {fill(tr("grammar.practiceSome"), { n: page.lessonCounts[lessonId] ?? list.length })}
                </Link>
              </div>
              {list.map((m) => {
                const e = m.exercise;
                const right = e.alreadyCorrect ? ok : answerText(e, e.answers?.[0] ?? "", ok);
                const why = explainLang === "en" ? (e.explanationEn ?? e.explanationVi) : (e.explanationVi ?? e.explanationEn);
                return (
                  <article key={e.id} className={cn(card, "flex flex-col gap-1.5 p-4")}>
                    <span className="text-sm text-muted-foreground">
                      {tr(`grammar.type.${e.type}`)}
                      {m.wrongCount > 1 && ` · ${fill(tr("grammar.wrongTimes"), { n: m.wrongCount })}`}
                    </span>
                    <p className="break-words text-[17px] font-medium leading-[26px]">{e.prompt}</p>
                    <p className="break-words">
                      <span className="mr-2 text-sm text-muted-foreground">{tr("grammar.youAnswered")}</span>
                      <s className="text-destructive">{answerText(e, m.userAnswer, ok)}</s>
                    </p>
                    <p className="break-words">
                      <span className="mr-2 text-sm text-muted-foreground">{tr("grammar.rightAnswer")}</span>
                      <b className="text-success">{right}</b>
                    </p>
                    {why && <p className="text-muted-foreground">{why}</p>}
                  </article>
                );
              })}
            </section>
          );
        })}
      </ListFrame>
    </>
  );
}
