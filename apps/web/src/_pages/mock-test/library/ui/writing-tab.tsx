import Link from "next/link";
import { NotebookPen, Shuffle } from "lucide-react";
import { callApi } from "@/shared/server";
import { ListFrame, type ListFilterDef } from "@/shared/ui";
import { ListGrid } from "@/shared/ui";
import { frameStateOf, listApiPath } from "@/shared/lib";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { ScopeDialog } from "./scope-dialog";
import type { WritingList } from "@/features/writing-speaking";
import { card, chip, outlineBtn } from "@/features/writing-speaking";
import { Empty, Q, QuotaBanner } from "./tab-parts";

const T1_TYPES = ["line", "bar", "pie", "table", "map", "process", "mixed"];

const T2_TYPES = ["opinion", "discussion", "problem_solution", "two_part", "advantages_disadvantages"];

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
    { key: "topic", label: tr("list.f.topic"), options: topics.map((x) => ({ value: x, label: tr(`writingSpeaking.wtopic.${x}`) })) },
    {
      key: "type",
      label: tr("list.f.type"),
      options: [...T1_TYPES, ...(module === "general" ? ["letter"] : []), ...T2_TYPES].map((x) => ({
        value: x,
        label: tr(`writingSpeaking.type.${x}`),
      })),
    },
  ];
  const random = list.tests.find((x) => !x.done) ?? list.tests[0];
  const picked = query.pick ? list.tests.find((x) => x.id === query.pick) : undefined;
  const other = module === "academic" ? "general" : "academic";
  const typeName = (x: WritingList["tests"][number]) =>
    `${tr(`writingSpeaking.type.${x.task1.type}`)}${x.task1.tone ? ` (${tr(`writingSpeaking.tone.${x.task1.tone}`)})` : ""} · ${tr(`writingSpeaking.type.${x.task2.type}`)}`;

  return (
    <>
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">
          {tr(module === "academic" ? "writingSpeaking.academic" : "writingSpeaking.general")}
        </span>
        {" · "}
        <Link
          href={href({ module: other, topic: undefined, pick: undefined })}
          className="text-primary-text underline-offset-2 hover:underline"
        >
          {fill(tr("writingSpeaking.switchTo"), {
            name: tr(other === "academic" ? "writingSpeaking.academic" : "writingSpeaking.general"),
          })}
        </Link>
      </p>
      <QuotaBanner list={list} locale={locale} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label={tr("writingSpeaking.byType")} className="inline-flex gap-0.5 rounded-full bg-muted p-1">
          <Link
            role="radio"
            aria-checked={!byType}
            href={href({ by: undefined, pick: undefined })}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium",
              !byType ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground",
            )}
          >
            {tr("writingSpeaking.byTopic")}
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
            {tr("writingSpeaking.byType")}
          </Link>
        </div>
        {random && (
          <Link href={href({ pick: random.id })} scroll={false} className={outlineBtn}>
            <Shuffle className="size-4" aria-hidden />
            {tr("writingSpeaking.random")}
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
                        <p className="font-semibold">{tr(`writingSpeaking.type.${type}`)}</p>
                        <p className="text-sm text-muted-foreground">
                          {tr(`writingSpeaking.typeDesc.${type}`)} · {fill(tr("writingSpeaking.typeDone"), { a: done, b: tests.length })}
                        </p>
                      </div>
                      <Link href={href({ pick: next.id })} scroll={false} className={cn(outlineBtn, "h-10 shrink-0 px-4")}>
                        {tr("writingSpeaking.practiceNew")}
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
                      <span className="block text-sm text-muted-foreground">{tr("writingSpeaking.wTestMeta")}</span>
                      <span className="block text-sm text-muted-foreground">{typeName(x)}</span>
                      <span className="flex flex-wrap gap-1.5 pt-1">
                        {x.isNew && <span className={cn(chip, "border-primary/40 text-primary-text")}>{tr("writingSpeaking.new")}</span>}
                        {x.done && <span className={cn(chip, "border-success/40 text-success")}>{tr("writingSpeaking.done")}</span>}
                        {x.openAttemptId && (
                          <span className={cn(chip, "border-warning/40 text-warning")}>{tr("writingSpeaking.continue")}</span>
                        )}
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
          subtitle={`${tr(picked.module === "academic" ? "writingSpeaking.academic" : "writingSpeaking.general")} · ${typeName(picked)}`}
          closeHref={href({ pick: undefined })}
          locale={locale}
        />
      )}
    </>
  );
}
