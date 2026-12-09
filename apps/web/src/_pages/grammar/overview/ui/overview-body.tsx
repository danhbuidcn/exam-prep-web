import Link from "next/link";
import { ChevronDown, Play, Target } from "lucide-react";
import { ListFrame, type ListFilterDef } from "@/components/list/list-frame";
import { ListCard, ListGrid } from "@/components/list/list-card";
import { frameStateOf } from "@/components/list/server";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { card, chip, chipTone, type Overview } from "@/components/grammar/shared";

export const GRAMMAR_PAGE_SIZE = 100;
export const GRAMMAR_FILTERS = ["skill"];

export function OverviewBody({ data, locale, searching = false }: { data: Overview; locale: Locale; searching?: boolean }) {
  const tr = (key: string) => t(locale, key);
  const name = (x: { name_en: string; name_vi: string }) => (locale === "vi" ? x.name_vi : x.name_en);
  const next = data.next;
  const filters: ListFilterDef[] = [
    {
      key: "skill",
      label: tr("list.f.skill"),
      options: (["w1", "w2", "speaking"] as const).map((s) => ({ value: s, label: tr(`grammar.skill.${s}`) })),
    },
  ];
  const groups = data.tiers
    .map((tier) => ({ tier, topics: data.list.items.filter((x) => x.tier === tier.code) }))
    .filter((g) => g.topics.length > 0);
  const nextSlug = next.kind === "lesson" && "topicSlug" in next ? next.topicSlug : null;
  const current =
    groups.find((g) => g.topics.some((x) => x.slug === nextSlug)) ??
    groups.find((g) => g.topics.some((x) => x.done < x.lessons)) ??
    groups[0];

  return (
    <>
      {next.kind === "lesson" && "topicSlug" in next ? (
        <Link
          href={`/ielts/grammar/${next.topicSlug}/${next.lessonSlug}`}
          className={cn(card, "flex flex-col gap-1 p-4 hover:border-primary sm:px-5")}
        >
          <b className="flex items-center gap-2 text-base">
            <Play className="size-[18px] shrink-0 text-primary-text" aria-hidden />
            {fill(tr("grammar.next.lesson"), { topic: next.topicEn, lesson: next.lessonEn })}
          </b>
          <span className="text-sm text-muted-foreground">
            {next.topicVi} · {next.lessonVi}
            {next.at > 0 && ` · ${fill(tr("grammar.state.doing"), { n: Math.min(next.at + 1, next.questions), total: next.questions })}`}
          </span>
        </Link>
      ) : next.kind === "check" ? (
        <Link href="/ielts/grammar/check" className={cn(card, "flex flex-col gap-1 p-4 hover:border-primary sm:px-5")}>
          <b className="flex items-center gap-2 text-base">
            <Target className="size-[18px] shrink-0 text-primary-text" aria-hidden />
            {tr("grammar.next.check")}
          </b>
          <span className="text-sm text-muted-foreground">{tr("grammar.next.checkHint")}</span>
        </Link>
      ) : (
        <div className={cn(card, "flex flex-col gap-1 p-4 sm:px-5")}>
          <b className="text-base">{tr("grammar.next.allDone")}</b>
          <span className="text-sm text-muted-foreground">{tr("grammar.next.allDoneHint")}</span>
        </div>
      )}

      <p className="flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
        <Link href="/ielts/grammar/mistakes" className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">
          {fill(tr("grammar.myMistakes"), { n: data.mistakes })}
        </Link>
        {next.kind !== "check" && (
          <>
            <span aria-hidden>·</span>
            <Link href="/ielts/grammar/check" className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">
              {tr("grammar.findGaps")}
            </Link>
          </>
        )}
      </p>

      <ListFrame
        locale={locale}
        placeholder={tr("list.search.grammar")}
        filters={filters}
        facets={data.list.facets}
        state={frameStateOf(data.list, GRAMMAR_PAGE_SIZE)}
        total={data.list.total}
        defaultSize={GRAMMAR_PAGE_SIZE}
        paging={false}
      >
        <div className="flex flex-col gap-3">
          {groups.map(({ tier, topics }) => {
            const done = topics.reduce((n, x) => n + x.done, 0);
            const total = topics.reduce((n, x) => n + x.lessons, 0);
            return (
              <details
                key={tier.id}
                open={searching || tier.id === current?.tier.id}
                className="group/tier flex flex-col"
                data-testid="grammar-tier"
              >
                <summary
                  className={cn(
                    card,
                    "flex min-h-14 cursor-pointer list-none items-center gap-x-2 px-4 py-3 group-open/tier:mb-3 group-open/tier:border-primary/40 group-open/tier:bg-primary/5 hover:border-primary/40 sm:px-5 [&::-webkit-details-marker]:hidden",
                  )}
                >
                  <h2 id={`tier-${tier.code}`} className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 text-lg font-semibold">
                    {name(tier)}
                    {tier.band_label && <span className="text-sm font-normal text-muted-foreground">{tier.band_label}</span>}
                  </h2>
                  <span className="text-sm tabular-nums text-muted-foreground">
                    {fill(tr("grammar.tierSummary"), { t: topics.length, x: done, n: total })}
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open/tier:rotate-180"
                    aria-hidden
                  />
                </summary>
                <ListGrid>
                  {topics.map((x) => (
                    <ListCard
                      key={x.id}
                      title={x.name_en}
                      sub={locale === "vi" ? x.name_vi : undefined}
                      chip={x.mastered ? tr("grammar.mastered") : undefined}
                      meta={[
                        fill(tr("grammar.lessonsDone"), { x: x.done, n: x.lessons }),
                        ...(x.band_chip ? [fill(tr("grammar.band"), { b: x.band_chip })] : []),
                      ]}
                      href={`/ielts/grammar/${x.slug}`}
                      action={tr("list.enter")}
                      highlight={x.slug === nextSlug}
                      progress={x.lessons ? x.done / x.lessons : 0}
                    />
                  ))}
                </ListGrid>
              </details>
            );
          })}
        </div>
      </ListFrame>

      {data.tiers.some((tier) => tier.sets.length > 0) && (
        <section className="flex flex-col gap-3 rounded-2xl border bg-secondary/60 p-4" data-testid="grammar-sets">
          <b>{tr("grammar.sets")}</b>
          {data.tiers
            .filter((tier) => tier.sets.length > 0)
            .map((tier) => (
              <div key={tier.id} className="flex flex-col gap-1.5">
                <span className="text-sm text-muted-foreground">
                  {name(tier)} · {fill(tr("grammar.setsHint"), { n: tier.sets.length })}
                </span>
                <div className="flex flex-wrap gap-2">
                  {tier.sets.map((s, i) => (
                    <Link
                      key={s.id}
                      href={`/ielts/grammar/sets/${s.id}`}
                      className={cn(
                        chip,
                        "min-h-11 px-3 text-sm sm:min-h-9",
                        s.done ? chipTone.ok : chipTone.new,
                        "hover:ring-1 hover:ring-primary",
                      )}
                    >
                      {s.done && "✓ "}
                      {fill(tr("grammar.set"), { n: i + 1 })}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
        </section>
      )}
    </>
  );
}
