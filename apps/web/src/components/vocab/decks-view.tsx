"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { s3Action } from "@/app/(app)/ielts/s3-actions";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { Chip, FilterChips, ProgressBar3 } from "./parts";
import type { Deck } from "./types";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** Deck name: level · topic (+ part number when a topic has more than 50 words). */
function deckName(deck: Deck, locale: Locale) {
  const part = deck.title.match(/\((\d+)\)$/)?.[1];
  return `${deck.cefr} · ${t(locale, `topic.${deck.topic}`)}${part ? ` (${part})` : ""}`;
}

/** Saves the first 10 unsaved words of a deck, then opens a session of just those. */
function useDeckStudy(locale: Locale) {
  const router = useRouter();
  // `fetching` covers the request; `opened` + `navigating` keep the button busy until the review page has opened (router.push alone returns at once).
  const [fetching, setFetching] = useState<string | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const [navigating, startNavigation] = useTransition();
  const start = async (deckId: string) => {
    setFetching(deckId);
    try {
      const { userWordIds } = await s3Action<{ userWordIds: string[] }>("POST", `/ielts/vocab/decks/${deckId}/study-ten`);
      if (!userWordIds.length) {
        toast(t(locale, "vocab.noneLeft"));
        return;
      }
      setOpened(deckId);
      startNavigation(() => router.push(`/ielts/vocab/review?kind=new&ids=${userWordIds.join(",")}`));
    } catch {
      toast.error(t(locale, "vocab.failed"));
    } finally {
      setFetching(null);
    }
  };
  return { start, pending: fetching ?? (navigating ? opened : null) };
}

export function DecksView({ decks, locale }: { decks: Deck[]; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [level, setLevel] = useState("");
  const { start, pending } = useDeckStudy(locale);
  const shown = decks.filter((d) => !level || d.cefr === level);
  const levels = LEVELS.filter((l) => decks.some((d) => d.cefr === l));
  const suggestion = decks.find((d) => d.fresh > 0);

  return (
    <div className="flex flex-col gap-4">
      {suggestion && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border bg-primary/8 px-4 py-3 sm:px-5">
          <span className="text-sm">{fill(tr("vocab.deckSuggest"), { name: deckName(suggestion, locale) })}</span>
          <Button size="form" className="h-10 rounded-2xl font-bold max-md:h-11" disabled={pending === suggestion.id} onClick={() => start(suggestion.id)}>
            {tr("vocab.study10")}
          </Button>
        </section>
      )}
      <FilterChips label={tr("vocab.levelLabel")} value={level} onChange={setLevel} options={[{ value: "", label: tr("vocab.allLevels") }, ...levels.map((l) => ({ value: l, label: l }))]} />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((d) => {
          const finished = d.total > 0 && d.mastered === d.total;
          return (
            <article key={d.id} className="flex min-w-0 flex-col gap-1.5 rounded-[20px] border bg-card px-4 py-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <b className="text-base">{deckName(d, locale)}</b>
                {finished && <Chip tone="success">{tr("vocab.deckDone")}</Chip>}
              </div>
              <span className="text-xs text-muted-foreground">{fill(tr("vocab.wordsN"), { n: d.total })}</span>
              <ProgressBar3 known={d.mastered} learning={d.learning} total={d.total} />
              <span className="text-xs text-muted-foreground">{fill(tr("vocab.progress"), { m: d.mastered, l: d.learning, f: d.fresh })}</span>
              <div className="mt-1 flex flex-wrap justify-end gap-2">
                <Link href={`/ielts/vocab?tab=decks&deck=${d.id}`} className="inline-flex h-9 items-center rounded-xl border border-input bg-card px-3 text-sm font-medium hover:bg-muted max-md:h-11">
                  {tr("vocab.viewWords")}
                </Link>
                <Button className="h-9 rounded-xl px-3 font-bold max-md:h-11" disabled={d.fresh === 0 || pending === d.id} onClick={() => start(d.id)}>
                  {tr("vocab.study10")}
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** Head of one deck's word list: back link, name, "Học 10". */
export function DeckHeader({ deck, locale }: { deck: Deck; locale: Locale }) {
  const { start, pending } = useDeckStudy(locale);
  return (
    <div className="flex flex-col gap-2">
      <Link href="/ielts/vocab?tab=decks" className="inline-flex min-h-11 w-fit items-center gap-1 text-sm font-medium text-primary-text">
        <ChevronLeft className="size-4" aria-hidden />
        {t(locale, "vocab.sub.decks")}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">
          {deckName(deck, locale)} · {fill(t(locale, "vocab.wordsN"), { n: deck.total })}
        </h2>
        <Button className="h-10 rounded-2xl px-4 font-bold max-md:h-11" disabled={deck.fresh === 0 || pending === deck.id} onClick={() => start(deck.id)}>
          {t(locale, "vocab.study10")}
        </Button>
      </div>
    </div>
  );
}
