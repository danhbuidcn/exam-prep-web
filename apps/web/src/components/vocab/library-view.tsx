"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MoreHorizontal, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { s3Action } from "@/app/(app)/ielts/s3-actions";
import { TOPICS } from "@/lib/i18n-s3/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { EmptyCard, FilterChips, ShowMore, WordCard } from "./parts";
import { libraryHref, libraryQuery, type LibraryFilter } from "./query";
import type { LibraryItem } from "./types";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** F1 library: search, filters behind "Lọc", "⋯" menu (Học 10 · Ngẫu nhiên 10), word grid with "Xem thêm 30". */
export function LibraryView({
  locale,
  filter,
  levels,
  initial,
}: {
  locale: Locale;
  filter: LibraryFilter;
  levels: Record<string, number>;
  initial: { total: number; words: LibraryItem[] };
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [q, setQ] = useState(filter.q);
  const [words, setWords] = useState(initial.words);
  const [pending, setPending] = useState(false);
  const active = (filter.cefr ? 1 : 0) + (filter.topic ? 1 : 0);
  const [open, setOpen] = useState(active > 0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // New server data (filter changed) → back to the first 30.
  useEffect(() => setWords(initial.words), [initial]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const search = (value: string) => {
    setQ(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => router.replace(libraryHref({ ...filter, q: value.trim() }), { scroll: false }), 300);
  };

  const go = (over: Partial<LibraryFilter>) => router.replace(libraryHref({ ...filter, q: q.trim(), ...over }), { scroll: false });

  const loadMore = async () => {
    setPending(true);
    try {
      const page = await s3Action<{ total: number; words: LibraryItem[] }>("GET", libraryQuery(filter, words.length));
      setWords((cur) => [...cur, ...page.words]);
    } catch {
      toast.error(tr("vocab.failed"));
    } finally {
      setPending(false);
    }
  };

  const studyTen = async (random: boolean) => {
    try {
      const { userWordIds } = await s3Action<{ userWordIds: string[] }>("POST", "/ielts/vocab/library/study-ten", {
        q: filter.q || undefined,
        cefr: filter.cefr ? [filter.cefr] : undefined,
        topic: filter.topic ? [filter.topic] : undefined,
        random,
      });
      if (!userWordIds.length) return toast(tr("vocab.noneLeft"));
      toast.success(fill(tr("vocab.savedStart"), { n: userWordIds.length }));
      router.push(`/ielts/vocab/review?kind=new&ids=${userWordIds.join(",")}`);
    } catch {
      toast.error(tr("vocab.failed"));
    }
  };

  const activeChips = [
    filter.cefr && { name: filter.cefr, clear: { cefr: "" } },
    filter.topic && { name: tr(`topic.${filter.topic}`), clear: { topic: "" } },
  ].filter(Boolean) as { name: string; clear: Partial<LibraryFilter> }[];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <input
          type="search"
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder={tr("vocab.search")}
          aria-label={tr("vocab.search")}
          maxLength={60}
          className="h-11 min-w-0 flex-1 rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
        />
        <Button variant="card" className="h-11 rounded-2xl px-3.5" aria-expanded={open} onClick={() => setOpen(!open)}>
          <SlidersHorizontal className="size-4" aria-hidden />
          {active ? fill(tr("vocab.filterN"), { n: active }) : tr("vocab.filter")}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="card" className="size-11 rounded-2xl" aria-label={tr("vocab.more")} />}>
            <MoreHorizontal className="size-[18px]" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-52">
            <DropdownMenuItem className="min-h-11 px-3" disabled={!initial.total} onClick={() => studyTen(false)}>{tr("vocab.learn10")}</DropdownMenuItem>
            <DropdownMenuItem className="min-h-11 px-3" disabled={!initial.total} onClick={() => studyTen(true)}>{tr("vocab.random10")}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {!open && activeChips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeChips.map((c) => (
            <button key={c.name} type="button" onClick={() => go(c.clear)} aria-label={fill(tr("vocab.removeFilter"), { name: c.name })} className="inline-flex h-9 items-center gap-1 rounded-full bg-primary/10 px-3 text-sm font-medium text-primary-text max-md:h-11">
              {c.name}
              <X className="size-3.5" aria-hidden />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="flex flex-col gap-2">
          <FilterChips
            label={tr("vocab.levelLabel")}
            value={filter.cefr}
            onChange={(cefr) => go({ cefr })}
            options={[
              { value: "", label: tr("vocab.allLevels") },
              ...LEVELS.map((l) => ({
                value: l,
                label: levels[l] ? fill(tr("vocab.levelCount"), { l, n: levels[l].toLocaleString(locale) }) : fill(tr("vocab.levelSoon"), { l }),
                disabled: !levels[l],
              })),
            ]}
          />
          <FilterChips
            label={tr("vocab.topicLabel")}
            value={filter.topic}
            onChange={(topic) => go({ topic })}
            options={[{ value: "", label: tr("vocab.allTopics") }, ...TOPICS.map((tp) => ({ value: tp, label: tr(`topic.${tp}`) }))]}
          />
        </div>
      )}

      {words.length ? (
        <>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {words.map((w) => <WordCard key={w.id} word={w} locale={locale} />)}
          </div>
          <ShowMore left={initial.total - words.length} onClick={loadMore} pending={pending} locale={locale} />
        </>
      ) : (
        <EmptyCard text={tr("vocab.noMatch")}>
          <Button variant="card" size="form" onClick={() => { if (timer.current) clearTimeout(timer.current); setQ(""); router.replace("/ielts/vocab", { scroll: false }); }}>{tr("vocab.clearFilters")}</Button>
        </EmptyCard>
      )}
    </div>
  );
}
