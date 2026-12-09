"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogActions, EditDialog } from "@/components/ui/edit-dialog";
import { ListFrame, useListNav, type ListFilterDef } from "@/components/list/list-frame";
import { LoadMoreFooter, useLoadMore } from "@/components/list/load-more";
import { ListRow, ListRows, ListTag } from "@/components/list/list-card";
import { s3Action } from "@/shared/api";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { AddWordsDialog } from "./add-words-dialog";
import { Chip, EmptyCard } from "./parts";
import { MY_WORDS_PAGE } from "./query";
import type { MyWord, MyWordsList, MyWordsPage, WordGroup, WordKind } from "./types";

const SOURCES = ["library", "deck", "group", "reading", "listening", "writing", "speaking", "dictation", "manual"] as const;
const KINDS: WordKind[] = ["word", "collocation", "phrasal"];

export function withBold(text: string, word: string) {
  const [before, after = ""] = text.split("{w}");
  return (
    <>
      {before}
      <b className="text-foreground">{word}</b>
      {after}
    </>
  );
}

const DAY = 86_400_000;

function nextText(w: MyWord, locale: Locale) {
  if (w.missingMeaning) return t(locale, "vocab.next.cannot");
  if (!w.nextDue) return t(locale, "vocab.next.new");
  const days = Math.round((new Date(w.nextDue).getTime() - Date.now()) / DAY);
  return days <= 0 ? t(locale, "vocab.next.today") : fill(t(locale, "vocab.next.days"), { n: days });
}

const matchesSource = (source: string | undefined, s: string) => !source || s === source || (source === "manual" && s === "import");

export function MyWordsView({ initial, aiAvailable, locale }: { initial: MyWordsList; aiAvailable: boolean; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const search = useSearchParams();
  const { go } = useListNav();
  const [pending, setPending] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<{ word: MyWord; value: string } | null>(null);
  const [deleting, setDeleting] = useState<MyWord | null>(null);
  const [edited, setEdited] = useState<Record<string, string | null>>({});
  const source = initial.filters.source;
  const data = initial;

  const more = useLoadMore(initial.words, async (offset) => {
    const params = new URLSearchParams(search.toString());
    params.set("offset", String(offset));
    params.delete("page");
    return (await s3Action<MyWordsPage>("GET", `/ielts/vocab/words?${params}`)).words;
  });
  const reload = () => router.refresh();

  const saveMeaning = async () => {
    if (!editing) return;
    const value = editing.value.trim();
    try {
      await s3Action("PATCH", `/ielts/vocab/words/${editing.word.id}`, { meaning: value || null }, "/ielts/vocab");
      setEdited((cur) => ({ ...cur, [editing.word.id]: value || editing.word.libraryMeaningVi }));
      setEditing(null);
      toast.success(tr("vocab.meaningSaved"));
    } catch {
      toast.error(tr("vocab.failed"));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setPending(true);
    try {
      await s3Action("DELETE", `/ielts/vocab/words/${deleting.id}`, undefined, "/ielts/vocab");
      toast(fill(tr("vocab.deleted"), { w: deleting.text }));
      setDeleting(null);
      reload();
    } catch {
      toast.error(tr("vocab.failed"));
    } finally {
      setPending(false);
    }
  };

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
  const dialogs = (
    <>
      <AddWordsDialog open={adding} onOpenChange={setAdding} locale={locale} aiAvailable={aiAvailable} onAdded={reload} />
      <EditDialog
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        title={tr("vocab.editTitle")}
        closeLabel={tr("vocab.close")}
      >
        {editing && (
          <div className="flex flex-col gap-3">
            <b className="text-2xl">{editing.word.text}</b>
            {editing.word.contentRef && editing.word.libraryMeaningVi && (
              <p className="text-xs text-muted-foreground">{fill(tr("vocab.libMeaning"), { m: editing.word.libraryMeaningVi })}</p>
            )}
            <input
              className="h-12 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              value={editing.value}
              maxLength={200}
              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && saveMeaning()}
              placeholder={tr("vocab.meaningVi")}
              aria-label={tr("vocab.meaningVi")}
              autoFocus
            />
            <DialogActions>
              <Button variant="card" size="form" onClick={() => setEditing(null)}>
                {tr("vocab.cancel")}
              </Button>
              <Button size="form" className="font-bold" onClick={saveMeaning}>
                {tr("vocab.saveBtn")}
              </Button>
            </DialogActions>
          </div>
        )}
      </EditDialog>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={tr("vocab.deleteTitle")}
        body={deleting ? withBold(tr("vocab.deleteBody"), deleting.text) : null}
        closeLabel={tr("vocab.close")}
        cancelLabel={tr("vocab.cancel")}
        confirmLabel={tr("vocab.delete")}
        danger
        pending={pending}
        onConfirm={confirmDelete}
      />
    </>
  );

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
