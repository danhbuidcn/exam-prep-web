"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/shared/ui";
import { ListFrame, useListNav, type ListFilterDef } from "@/shared/ui";
import { LoadMoreFooter, useLoadMore } from "@/shared/ui";
import { ListRow, ListRows, ListTag } from "@/shared/ui";
import { learningApiAction } from "@/shared/api";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { nextText, matchesSource } from "../model/my-words-helpers";
import { MyWordsDialogs } from "./my-words-dialogs";
import { useWordActions } from "../model/use-word-actions";
import { Chip, EmptyCard } from "./vocab-parts";
import { MY_WORDS_PAGE } from "../model/vocab-query";
import type { MyWordsList, MyWordsPage, WordGroup, WordKind } from "../model/vocab-types";

const SOURCES = ["library", "deck", "group", "reading", "listening", "writing", "speaking", "dictation", "manual"] as const;
const KINDS: WordKind[] = ["word", "collocation", "phrasal"];

export function MyWordsView({ initial, aiAvailable, locale }: { initial: MyWordsList; aiAvailable: boolean; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const search = useSearchParams();
  const { go } = useListNav();
  const actions = useWordActions(locale);
  const { edited, setEditing, setDeleting, setAdding } = actions;
  const source = initial.filters.source;
  const data = initial;

  const more = useLoadMore(initial.words, async (offset) => {
    const params = new URLSearchParams(search.toString());
    params.set("offset", String(offset));
    params.delete("page");
    return (await learningApiAction<MyWordsPage>("GET", `/ielts/vocab/words?${params}`)).words;
  });
  const groupTitle = (g: WordGroup) => g.sourceTitle ?? tr(`vocab.src.${g.source}`);
  const groups = data.groups.filter((g) => matchesSource(source, g.source));

  const head = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">{fill(tr("vocab.mine.title"), { n: data.total })}</h2>
      <Button className="h-10 rounded-2xl px-4 font-bold max-md:h-11" onClick={() => setAdding(true)}>
        {tr("vocab.mine.add")}
      </Button>
    </div>
  );
  const dialogs = <MyWordsDialogs locale={locale} aiAvailable={aiAvailable} actions={actions} />;

  if (data.total === 0) {
    return (
      <div className="flex flex-col gap-4">
        {head}
        <EmptyCard text={tr("vocab.mine.empty")}>
          <Link
            href="/ielts/vocab"
            className="inline-flex h-12 items-center rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground"
          >
            {tr("vocab.mine.openLibrary")}
          </Link>
        </EmptyCard>
        {dialogs}
      </div>
    );
  }

  const filters: ListFilterDef[] = [
    { key: "source", label: tr("list.f.source"), options: SOURCES.map((v) => ({ value: v, label: tr(`vocab.src.${v}`) })) },
    { key: "kind", label: tr("list.f.kind"), options: KINDS.map((v) => ({ value: v, label: tr(`vocab.kind.${v}`) })) },
  ];
  const words = more.items;
  const dateOf = (iso: string) =>
    new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { day: "2-digit", month: "2-digit", timeZone: DEFAULT_TIMEZONE });

  return (
    <div className="flex flex-col gap-4">
      {head}
      {groups.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((g) => {
            const on = Boolean(source) && g.source === source;
            return (
              <article
                key={`${g.source}|${g.sourceRef ?? ""}`}
                className={cn("flex min-w-0 flex-col gap-1 rounded-[20px] border bg-card px-4 py-3.5", on && "border-primary")}
              >
                <b className="truncate text-base">{groupTitle(g)}</b>
                <span className="text-xs text-muted-foreground">{fill(tr("vocab.group.saved"), { n: g.total })}</span>
                <span className="text-xs text-muted-foreground">
                  {fill(tr("vocab.group.counts"), { d: g.due, f: g.fresh, t: g.total })}
                </span>
                <div className="mt-1 flex flex-wrap items-center justify-end gap-2">
                  <Button
                    variant="card"
                    className="h-9 rounded-xl px-3 max-md:h-11"
                    onClick={() => go({ filters: { source: on ? "all" : g.source === "import" ? "manual" : g.source } })}
                  >
                    {tr(on ? "vocab.group.unfilter" : "vocab.viewWords")}
                  </Button>
                  {g.fresh > 0 ? (
                    <Link
                      href="/ielts/vocab/review?kind=new"
                      className="inline-flex h-9 items-center rounded-xl bg-primary px-3 text-sm font-bold text-primary-foreground max-md:h-11"
                    >
                      {fill(tr("vocab.group.learn"), { n: g.fresh })}
                    </Link>
                  ) : (
                    <Chip tone="success">{tr("vocab.group.done")}</Chip>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ListFrame
        locale={locale}
        placeholder={tr("list.search.mine")}
        filters={filters}
        facets={data.facets}
        state={{ q: data.q, filters: data.filters, page: 1, size: MY_WORDS_PAGE }}
        total={data.filteredTotal}
        defaultSize={MY_WORDS_PAGE}
        footer={
          <LoadMoreFooter
            shown={words.length}
            total={data.filteredTotal}
            batch={MY_WORDS_PAGE}
            pending={more.pending}
            failed={more.failed}
            onMore={more.more}
            locale={locale}
          />
        }
      >
        <ListRows>
          {words.map((w) => {
            const meaning = w.id in edited ? edited[w.id] : w.meaningVi;
            return (
              <ListRow
                key={w.id}
                title={w.text}
                sub={
                  <>
                    {!meaning ? (
                      <Chip tone="warning" className="mr-1">
                        {tr("vocab.missing")}
                      </Chip>
                    ) : (
                      meaning
                    )}
                    <span className="block text-xs">{nextText({ ...w, meaningVi: meaning, missingMeaning: !meaning }, locale)}</span>
                  </>
                }
                tags={
                  <>
                    <ListTag>{w.sourceTitle ?? tr(`vocab.src.${w.source}`)}</ListTag>
                    <small className="text-xs text-muted-foreground">{dateOf(w.createdAt)}</small>
                  </>
                }
                right={
                  <>
                    <Button
                      variant="ghost"
                      className="h-9 rounded-xl px-3 max-md:h-11"
                      onClick={() => setEditing({ word: w, value: !meaning ? "" : meaning })}
                    >
                      {tr("vocab.edit")}
                    </Button>
                    <Button
                      variant="ghost"
                      className="h-9 rounded-xl px-3 text-destructive hover:text-destructive max-md:h-11"
                      onClick={() => setDeleting(w)}
                    >
                      {tr("vocab.delete")}
                    </Button>
                  </>
                }
              />
            );
          })}
        </ListRows>
      </ListFrame>
      {dialogs}
    </div>
  );
}
