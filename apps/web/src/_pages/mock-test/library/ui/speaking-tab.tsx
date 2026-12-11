import Link from "next/link";
import { Mic, Shuffle } from "lucide-react";
import { callApi } from "@/shared/server";
import { ListFrame, type ListFilterDef } from "@/shared/ui";
import { ListGrid } from "@/shared/ui";
import { frameStateOf, listApiPath } from "@/shared/lib";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { P3Frames } from "./part3-frames";
import { ScopeDialog } from "./scope-dialog";
import type { SpeakingList } from "@/features/writing-speaking";
import { card, chip, outlineBtn, primaryBtn } from "@/features/writing-speaking";
import { Q, QuotaBanner, fchip } from "./tab-parts";

const P1 = [
  "self_home",
  "study_work",
  "media_tech",
  "free_time",
  "shopping_money",
  "people_occasions",
  "weather",
  "travel",
  "food",
  "sport_health",
  "daily_life",
];

const P2 = ["event", "object", "place", "person", "activity"];

export async function SpeakingTab({ locale, query, href }: { locale: Locale; query: Q; href: (over: Q) => string }) {
  const tr = (key: string) => t(locale, key);
  const list = await callApi<SpeakingList>("GET", listApiPath("/ielts/speaking/tests", query, ["topic"]));
  const filters: ListFilterDef[] = [
    {
      key: "topic",
      label: tr("list.f.topic"),
      options: [
        ...P1.map((c) => ({ value: `p1_${c}`, label: `P1 · ${tr(`writingSpeaking.cat.${c}`)}` })),
        ...P2.map((c) => ({ value: `p2_${c}`, label: `P2 · ${tr(`writingSpeaking.cat.${c}`)}` })),
        ...["opinion", "cause", "effect", "pros_cons", "compare", "change", "predict", "solution"].map((c) => ({
          value: `p3_${c}`,
          label: `P3 · ${tr(`writingSpeaking.cat.${c}`)}`,
        })),
      ],
    },
  ];
  const random = list.tests.find((x) => !x.done) ?? list.tests[0];
  const picked = query.pick ? list.tests.find((x) => x.id === query.pick) : undefined;
  const first = (pred: (x: SpeakingList["tests"][number]) => boolean) =>
    (list.tests.find((x) => pred(x) && !x.done) ?? list.tests.find(pred))?.id;
  const meta = (x: SpeakingList["tests"][number]) =>
    `P1 ${x.part1.map((c) => tr(`writingSpeaking.cat.${c}`)).join(", ")} · P2 ${tr(`writingSpeaking.cat.${x.part2}`)} · P3 ${tr(`writingSpeaking.cat.${x.part3}`)}`;
  const chipLink = (cat: string, id: string | undefined) =>
    id ? (
      <Link key={cat} href={href({ pick: id })} scroll={false} className={fchip(false)}>
        {tr(`writingSpeaking.cat.${cat}`)}
      </Link>
    ) : (
      <span key={cat} className={cn(fchip(false), "opacity-45")} aria-disabled>
        {tr(`writingSpeaking.cat.${cat}`)}
      </span>
    );

  return (
    <>
      <QuotaBanner list={list} locale={locale} />
      <section aria-label={tr("writingSpeaking.exam.enter")} className={cn(card, "flex flex-wrap items-center gap-3")}>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-text">
          <Mic className="size-5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1 basis-56">
          <b className="block">{tr("writingSpeaking.exam.enter")}</b>
          <span className="block text-sm text-muted-foreground">{tr("writingSpeaking.exam.enterHint")}</span>
        </span>
        <span className="flex flex-wrap gap-2">
          <Link href="/ielts/speaking/exam?mode=quick" className={primaryBtn}>
            {tr("writingSpeaking.exam.enterQuick")}
          </Link>
          <Link href="/ielts/speaking/exam?mode=full" className={outlineBtn}>
            {tr("writingSpeaking.exam.enterFull")}
          </Link>
        </span>
      </section>
      <div className="flex justify-end">
        {random && (
          <Link href={href({ pick: random.id })} scroll={false} className={outlineBtn}>
            <Shuffle className="size-4" aria-hidden />
            {tr("writingSpeaking.random")}
          </Link>
        )}
      </div>
      <ListFrame
        locale={locale}
        placeholder={tr("list.search.speaking")}
        filters={filters}
        facets={list.list.facets}
        state={frameStateOf(list.list, 12)}
        total={list.list.total}
        defaultSize={12}
      >
        <ListGrid>
          {list.list.items.map((x) => (
            <Link
              key={x.id}
              href={href({ pick: x.id })}
              scroll={false}
              className={cn(card, "flex gap-3 transition-colors hover:border-primary/50")}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-300">
                <Mic className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 space-y-0.5">
                <b className="block">{x.name}</b>
                <span className="block text-sm text-muted-foreground">{tr("writingSpeaking.sTestMeta")}</span>
                <span className="block text-sm text-muted-foreground">{meta(x)}</span>
                <span className="flex flex-wrap gap-1.5 pt-1">
                  {x.isNew && <span className={cn(chip, "border-primary/40 text-primary-text")}>{tr("writingSpeaking.new")}</span>}
                  {x.done && <span className={cn(chip, "border-success/40 text-success")}>{tr("writingSpeaking.done")}</span>}
                  {x.open && x.open.answered > 0 && (
                    <span className={cn(chip, "border-warning/40 text-warning")}>
                      {fill(tr("writingSpeaking.resumeCount"), { n: x.open.answered })}
                    </span>
                  )}
                </span>
              </span>
            </Link>
          ))}
        </ListGrid>
      </ListFrame>
      <section className={cn(card, "space-y-3")}>
        <h2 className="text-lg font-semibold">{tr("writingSpeaking.p1Topics")}</h2>
        <div className="flex flex-wrap gap-2">
          {P1.map((c) =>
            chipLink(
              c,
              first((x) => x.part1.includes(c)),
            ),
          )}
        </div>
      </section>
      <section className={cn(card, "space-y-3")}>
        <h2 className="text-lg font-semibold">{tr("writingSpeaking.p2Cards")}</h2>
        <div className="flex flex-wrap gap-2">
          {P2.map((c) =>
            chipLink(
              c,
              first((x) => x.part2 === c),
            ),
          )}
        </div>
      </section>
      <P3Frames
        locale={locale}
        items={["opinion", "cause", "effect", "pros_cons", "compare", "change", "predict", "solution"].map((c) => ({
          key: c,
          href: (() => {
            const id = first((x) => x.part3 === c);
            return id ? href({ pick: id }) : null;
          })(),
        }))}
      />
      {picked && (
        <ScopeDialog
          kind="speaking"
          testId={picked.id}
          title={picked.name}
          subtitle={meta(picked)}
          closeHref={href({ pick: undefined })}
          resume={picked.open}
          locale={locale}
        />
      )}
    </>
  );
}
