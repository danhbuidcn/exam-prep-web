import Link from "next/link";
import { AlertTriangle, BookOpen, Mic, NotebookPen, Shuffle } from "lucide-react";
import { callApi } from "@/lib/api";
import { ListFrame, type ListFilterDef } from "@/components/list/list-frame";
import { ListGrid } from "@/components/list/list-card";
import { frameStateOf, listApiPath } from "@/components/list/server";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { P3Frames } from "./part3-frames";
import { ScopeDialog } from "./scope-dialog";
import type { SpeakingList, WritingList } from "@/components/ws/types";
import { card, chip, outlineBtn, primaryBtn } from "@/components/ws/ws-header";

type Q = Record<string, string | undefined>;
const T1_TYPES = ["line", "bar", "pie", "table", "map", "process", "mixed"];
const T2_TYPES = ["opinion", "discussion", "problem_solution", "two_part", "advantages_disadvantages"];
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

const fchip = (on: boolean) =>
  cn(
    "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm",
    on ? "border-primary bg-primary/10 font-medium text-primary-text" : "bg-card hover:bg-muted",
  );

function QuotaBanner({ list, locale }: { list: { aiAvailable: boolean; quotaOk: boolean }; locale: Locale }) {
  if (list.aiAvailable && list.quotaOk) return null;
  return (
    <div role="status" className="flex items-start gap-2 rounded-2xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <span>{t(locale, list.aiAvailable ? "s4.quotaOut" : "s4.noKey")}</span>
    </div>
  );
}

function Empty({ locale, href }: { locale: Locale; href: string }) {
  return (
    <div className={cn(card, "flex flex-col items-center gap-3 py-10 text-center")}>
      <BookOpen className="size-8 text-muted-foreground" aria-hidden />
      <p>{t(locale, "s4.empty")}</p>
      <Link href={href} className={outlineBtn}>
        {t(locale, "s4.clearFilter")}
      </Link>
    </div>
  );
}

export async function WritingTab({
  locale,
  module,
  query,
  href,
}: {
  locale: Locale;
  module: "academic" | "general";
  query: Q;
  href: (over: Q) => string;
}) {
  const tr = (key: string) => t(locale, key);
  const list = await callApi<WritingList>("GET", listApiPath("/ielts/writing/tests", query, ["topic", "type"], { module }));
  const byType = query.by === "type";
  const topics = [...new Set(list.tests.map((x) => x.topic).filter(Boolean))] as string[];
  const filters: ListFilterDef[] = [
    { key: "topic", label: tr("list.f.topic"), options: topics.map((x) => ({ value: x, label: tr(`s4.wtopic.${x}`) })) },
    {
      key: "type",
      label: tr("list.f.type"),
      options: [...T1_TYPES, ...(module === "general" ? ["letter"] : []), ...T2_TYPES].map((x) => ({
        value: x,
        label: tr(`s4.type.${x}`),
      })),
    },
  ];
  const random = list.tests.find((x) => !x.done) ?? list.tests[0];
  const picked = query.pick ? list.tests.find((x) => x.id === query.pick) : undefined;
  const other = module === "academic" ? "general" : "academic";
  const typeName = (x: WritingList["tests"][number]) =>
    `${tr(`s4.type.${x.task1.type}`)}${x.task1.tone ? ` (${tr(`s4.tone.${x.task1.tone}`)})` : ""} · ${tr(`s4.type.${x.task2.type}`)}`;

  return (
    <>
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{tr(module === "academic" ? "s4.academic" : "s4.general")}</span>
        {" · "}
        <Link
          href={href({ module: other, topic: undefined, pick: undefined })}
          className="text-primary-text underline-offset-2 hover:underline"
        >
          {fill(tr("s4.switchTo"), { name: tr(other === "academic" ? "s4.academic" : "s4.general") })}
        </Link>
      </p>
      <QuotaBanner list={list} locale={locale} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label={tr("s4.byType")} className="inline-flex gap-0.5 rounded-full bg-muted p-1">
          <Link
            role="radio"
            aria-checked={!byType}
            href={href({ by: undefined, pick: undefined })}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium",
              !byType ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground",
            )}
          >
            {tr("s4.byTopic")}
          </Link>
          <Link
            role="radio"
            aria-checked={byType}
            href={href({ by: "type", pick: undefined })}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium",
              byType ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground",
            )}
          >
            {tr("s4.byType")}
          </Link>
        </div>
        {random && (
          <Link href={href({ pick: random.id })} scroll={false} className={outlineBtn}>
            <Shuffle className="size-4" aria-hidden />
            {tr("s4.random")}
          </Link>
        )}
      </div>

      {byType ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[
            ["Task 1", [...T1_TYPES, ...(module === "general" ? ["letter"] : [])], "task1"],
            ["Task 2", T2_TYPES, "task2"],
          ].map(([title, types, which]) => (
            <section key={title as string} className={card}>
              <h2 className="mb-2 text-lg font-semibold">{title as string}</h2>
              <ul className="divide-y">
                {(types as string[]).map((type) => {
                  const tests = list.tests.filter((x) => (which === "task1" ? x.task1.type : x.task2.type) === type);
                  const done = tests.filter((x) => x.done).length;
                  const next = tests.find((x) => !x.done) ?? tests[0];
                  if (!next) return null;
                  return (
                    <li key={type} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="font-semibold">{tr(`s4.type.${type}`)}</p>
                        <p className="text-sm text-muted-foreground">
                          {tr(`s4.typeDesc.${type}`)} · {fill(tr("s4.typeDone"), { a: done, b: tests.length })}
                        </p>
                      </div>
                      <Link href={href({ pick: next.id })} scroll={false} className={cn(outlineBtn, "h-10 shrink-0 px-4")}>
                        {tr("s4.practiceNew")}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <>
          {list.tests.length === 0 || query.empty === "1" ? (
            <Empty locale={locale} href={href({ topic: undefined, empty: undefined })} />
          ) : (
            <ListFrame
              locale={locale}
              placeholder={tr("list.search.writing")}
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
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-text">
                      <NotebookPen className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 space-y-0.5">
                      <b className="block">{x.name}</b>
                      <span className="block text-sm text-muted-foreground">{tr("s4.wTestMeta")}</span>
                      <span className="block text-sm text-muted-foreground">{typeName(x)}</span>
                      <span className="flex flex-wrap gap-1.5 pt-1">
                        {x.isNew && <span className={cn(chip, "border-primary/40 text-primary-text")}>{tr("s4.new")}</span>}
                        {x.done && <span className={cn(chip, "border-success/40 text-success")}>{tr("s4.done")}</span>}
                        {x.openAttemptId && <span className={cn(chip, "border-warning/40 text-warning")}>{tr("s4.continue")}</span>}
                      </span>
                    </span>
                  </Link>
                ))}
              </ListGrid>
            </ListFrame>
          )}
        </>
      )}
      {picked && (
        <ScopeDialog
          kind="writing"
          testId={picked.id}
          title={picked.name}
          subtitle={`${tr(picked.module === "academic" ? "s4.academic" : "s4.general")} · ${typeName(picked)}`}
          closeHref={href({ pick: undefined })}
          locale={locale}
        />
      )}
    </>
  );
}

export async function SpeakingTab({ locale, query, href }: { locale: Locale; query: Q; href: (over: Q) => string }) {
  const tr = (key: string) => t(locale, key);
  const list = await callApi<SpeakingList>("GET", listApiPath("/ielts/speaking/tests", query, ["topic"]));
  const filters: ListFilterDef[] = [
    {
      key: "topic",
      label: tr("list.f.topic"),
      options: [
        ...P1.map((c) => ({ value: `p1_${c}`, label: `P1 · ${tr(`s4.cat.${c}`)}` })),
        ...P2.map((c) => ({ value: `p2_${c}`, label: `P2 · ${tr(`s4.cat.${c}`)}` })),
        ...["opinion", "cause", "effect", "pros_cons", "compare", "change", "predict", "solution"].map((c) => ({
          value: `p3_${c}`,
          label: `P3 · ${tr(`s4.cat.${c}`)}`,
        })),
      ],
    },
  ];
  const random = list.tests.find((x) => !x.done) ?? list.tests[0];
  const picked = query.pick ? list.tests.find((x) => x.id === query.pick) : undefined;
  const first = (pred: (x: SpeakingList["tests"][number]) => boolean) =>
    (list.tests.find((x) => pred(x) && !x.done) ?? list.tests.find(pred))?.id;
  const meta = (x: SpeakingList["tests"][number]) =>
    `P1 ${x.part1.map((c) => tr(`s4.cat.${c}`)).join(", ")} · P2 ${tr(`s4.cat.${x.part2}`)} · P3 ${tr(`s4.cat.${x.part3}`)}`;
  const chipLink = (cat: string, id: string | undefined) =>
    id ? (
      <Link key={cat} href={href({ pick: id })} scroll={false} className={fchip(false)}>
        {tr(`s4.cat.${cat}`)}
      </Link>
    ) : (
      <span key={cat} className={cn(fchip(false), "opacity-45")} aria-disabled>
        {tr(`s4.cat.${cat}`)}
      </span>
    );

  return (
    <>
      <QuotaBanner list={list} locale={locale} />
      <section aria-label={tr("s4.exam.enter")} className={cn(card, "flex flex-wrap items-center gap-3")}>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-text">
          <Mic className="size-5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1 basis-56">
          <b className="block">{tr("s4.exam.enter")}</b>
          <span className="block text-sm text-muted-foreground">{tr("s4.exam.enterHint")}</span>
        </span>
        <span className="flex flex-wrap gap-2">
          <Link href="/ielts/speaking/exam?mode=quick" className={primaryBtn}>
            {tr("s4.exam.enterQuick")}
          </Link>
          <Link href="/ielts/speaking/exam?mode=full" className={outlineBtn}>
            {tr("s4.exam.enterFull")}
          </Link>
        </span>
      </section>
      <div className="flex justify-end">
        {random && (
          <Link href={href({ pick: random.id })} scroll={false} className={outlineBtn}>
            <Shuffle className="size-4" aria-hidden />
            {tr("s4.random")}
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
                <span className="block text-sm text-muted-foreground">{tr("s4.sTestMeta")}</span>
                <span className="block text-sm text-muted-foreground">{meta(x)}</span>
                <span className="flex flex-wrap gap-1.5 pt-1">
                  {x.isNew && <span className={cn(chip, "border-primary/40 text-primary-text")}>{tr("s4.new")}</span>}
                  {x.done && <span className={cn(chip, "border-success/40 text-success")}>{tr("s4.done")}</span>}
                  {x.open && x.open.answered > 0 && (
                    <span className={cn(chip, "border-warning/40 text-warning")}>{fill(tr("s4.resumeCount"), { n: x.open.answered })}</span>
                  )}
                </span>
              </span>
            </Link>
          ))}
        </ListGrid>
      </ListFrame>
      <section className={cn(card, "space-y-3")}>
        <h2 className="text-lg font-semibold">{tr("s4.p1Topics")}</h2>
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
        <h2 className="text-lg font-semibold">{tr("s4.p2Cards")}</h2>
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
