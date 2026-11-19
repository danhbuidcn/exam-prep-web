"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogActions, EditDialog } from "@/components/ui/edit-dialog";
import { Segmented } from "@/components/ui/segmented";
import { s3Action } from "@/app/(app)/ielts/s3-actions";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { AddWordsDialog } from "./add-words-dialog";
import { Chip, EmptyCard, FilterChips, ShowMore } from "./parts";
import type { MyWord, MyWordsPage, WordGroup, WordKind } from "./types";

const SOURCES = ["all", "library", "deck", "group", "reading", "listening", "writing", "speaking", "dictation", "manual"] as const;
type Source = (typeof SOURCES)[number];
type Kind = "all" | WordKind;

/** Splits a translated text around `{w}` and shows the word in bold. */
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

const matchesSource = (source: Source, s: string) => source === "all" || s === source || (source === "manual" && s === "import");

/** F2 "Từ của tôi": groups by source, filters, word list with "Xem thêm 30", edit meaning, delete, add words. */
export function MyWordsView({ initial, aiAvailable, locale }: { initial: MyWordsPage; aiAvailable: boolean; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [data, setData] = useState(initial);
  const [source, setSource] = useState<Source>("all");
  const [kind, setKind] = useState<Kind>("all");
  const [pending, setPending] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<{ word: MyWord; value: string } | null>(null);
  const [deleting, setDeleting] = useState<MyWord | null>(null);

  const query = (s: Source, k: Kind, offset = 0) => {
    const params = new URLSearchParams();
    if (s !== "all") params.set("source", s);
    if (k !== "all") params.set("kind", k);
    if (offset) params.set("offset", String(offset));
    return `/ielts/vocab/words?${params}`;
  };

  const load = async (s: Source, k: Kind) => {
    setPending(true);
    try {
      setData(await s3Action<MyWordsPage>("GET", query(s, k)));
    } catch {
      toast.error(tr("vocab.failed"));
    } finally {
      setPending(false);
    }
  };

  const filter = (s: Source, k: Kind) => {
    setSource(s);
    setKind(k);
    void load(s, k);
  };

  const loadMore = async () => {
    setPending(true);
    try {
      const page = await s3Action<MyWordsPage>("GET", query(source, kind, data.words.length));
      setData((cur) => ({ ...page, words: [...cur.words, ...page.words] }));
    } catch {
      toast.error(tr("vocab.failed"));
    } finally {
      setPending(false);
    }
  };

  const saveMeaning = async () => {
    if (!editing) return;
    const value = editing.value.trim();
    try {
      await s3Action("PATCH", `/ielts/vocab/words/${editing.word.id}`, { meaning: value || null }, "/ielts/vocab");
      const meaning = value || editing.word.libraryMeaningVi;
      setData((cur) => ({ ...cur, words: cur.words.map((w) => (w.id === editing.word.id ? { ...w, meaningVi: meaning, missingMeaning: !meaning } : w)) }));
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
      const fresh = await s3Action<MyWordsPage>("GET", query(source, kind));
      setData((cur) => ({ ...fresh, words: cur.words.filter((w) => w.id !== deleting.id) }));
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
      <Button className="h-10 rounded-2xl px-4 font-bold max-md:h-11" onClick={() => setAdding(true)}>{tr("vocab.mine.add")}</Button>
    </div>
  );
  const dialogs = (
    <>
      <AddWordsDialog open={adding} onOpenChange={setAdding} locale={locale} aiAvailable={aiAvailable} onAdded={() => load(source, kind)} />
      <EditDialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)} title={tr("vocab.editTitle")} closeLabel={tr("vocab.close")}>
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
              <Button variant="card" size="form" onClick={() => setEditing(null)}>{tr("vocab.cancel")}</Button>
              <Button size="form" className="font-bold" onClick={saveMeaning}>{tr("vocab.saveBtn")}</Button>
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
          <Link href="/ielts/vocab" className="inline-flex h-12 items-center rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground">{tr("vocab.mine.openLibrary")}</Link>
        </EmptyCard>
        {dialogs}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {head}
      <FilterChips label={tr("vocab.sourceLabel")} value={source} onChange={(s) => filter(s, kind)} options={SOURCES.map((s) => ({ value: s, label: tr(`vocab.src.${s}`) }))} />
      <div className="max-w-full overflow-x-auto">
        <Segmented
          label={tr("vocab.kindLabel")}
          value={kind}
          onChange={(k) => filter(source, k)}
          options={(["all", "word", "collocation", "phrasal"] as const).map((k) => [k, tr(`vocab.kind.${k}`)])}
        />
      </div>

      {groups.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((g) => {
            const on = source !== "all" && g.source === source;
            return (
              <article key={`${g.source}|${g.sourceRef ?? ""}`} className={cn("flex min-w-0 flex-col gap-1 rounded-[20px] border bg-card px-4 py-3.5", on && "border-primary")}>
                <b className="truncate text-base">{groupTitle(g)}</b>
                <span className="text-xs text-muted-foreground">{fill(tr("vocab.group.saved"), { n: g.total })}</span>
                <span className="text-xs text-muted-foreground">{fill(tr("vocab.group.counts"), { d: g.due, f: g.fresh, t: g.total })}</span>
                <div className="mt-1 flex flex-wrap items-center justify-end gap-2">
                  <Button variant="card" className="h-9 rounded-xl px-3 max-md:h-11" onClick={() => filter(on ? "all" : (g.source === "import" ? "manual" : g.source) as Source, kind)}>
                    {tr(on ? "vocab.group.unfilter" : "vocab.viewWords")}
                  </Button>
                  {g.fresh > 0 ? (
                    <Link href="/ielts/vocab/review?kind=new" className="inline-flex h-9 items-center rounded-xl bg-primary px-3 text-sm font-bold text-primary-foreground max-md:h-11">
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

      {data.words.length ? (
        <>
          <section className={cn("rounded-[20px] border bg-card py-1", pending && "opacity-60")}>
            {data.words.map((w) => (
              <div key={w.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b px-4 py-3 last:border-b-0 sm:px-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.5fr)_auto]">
                <div className="flex min-w-0 flex-col">
                  <b className="truncate">{w.text}</b>
                  <span className="truncate text-xs text-muted-foreground">
                    {tr(`vocab.kind.${w.kind}`)} · {w.sourceTitle ?? tr(`vocab.src.${w.source}`)}
                  </span>
                </div>
                <div className="col-start-1 row-start-2 flex min-w-0 flex-col md:col-start-2 md:row-start-1">
                  {w.missingMeaning ? <Chip tone="warning" className="self-start">{tr("vocab.missing")}</Chip> : <span className="truncate text-sm">{w.meaningVi}</span>}
                  <span className="text-xs text-muted-foreground">{nextText(w, locale)}</span>
                </div>
                <div className="col-start-2 row-span-2 row-start-1 flex flex-col gap-1 md:col-start-3 md:row-span-1 md:flex-row">
                  <Button variant="ghost" className="h-9 rounded-xl px-3 max-md:h-11" onClick={() => setEditing({ word: w, value: w.missingMeaning ? "" : w.meaningVi ?? "" })}>
                    {tr("vocab.edit")}
                  </Button>
                  <Button variant="ghost" className="h-9 rounded-xl px-3 text-destructive hover:text-destructive max-md:h-11" onClick={() => setDeleting(w)}>
                    {tr("vocab.delete")}
                  </Button>
                </div>
              </div>
            ))}
          </section>
          <ShowMore left={data.filteredTotal - data.words.length} onClick={loadMore} pending={pending} locale={locale} />
        </>
      ) : (
        <EmptyCard text={tr("vocab.mine.noMatch")}>
          <Button variant="card" size="form" onClick={() => filter("all", "all")}>{tr("vocab.clearFilters")}</Button>
        </EmptyCard>
      )}
      {dialogs}
    </div>
  );
}
