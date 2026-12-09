"use client";

import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { s3Action } from "@/shared/api";
import { TOPICS } from "@/shared/config";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { ListFrame, type ListFilterDef } from "@/components/list/list-frame";
import { ListGrid } from "@/components/list/list-card";
import { LoadMoreFooter, useLoadMore } from "@/components/list/load-more";
import { WordCard } from "@/components/vocab/parts";
import { libraryQuery, type LibraryFilter } from "@/components/vocab/query";
import type { LibraryItem } from "@/components/vocab/types";

const LibraryMenu = dynamic(() => import("../../../../components/vocab/library-menu").then((m) => m.LibraryMenu), { ssr: false });
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const PAGE = 30;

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
  const [armed, setArmed] = useState(false);
  const more = useLoadMore(
    initial.words,
    async (offset) => (await s3Action<{ total: number; words: LibraryItem[] }>("GET", libraryQuery(filter, offset))).words,
  );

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

  const filters: ListFilterDef[] = [
    { key: "cefr", label: tr("list.f.cefr"), options: LEVELS.map((v) => ({ value: v, label: v })) },
    { key: "topic", label: tr("list.f.topic"), options: TOPICS.map((v) => ({ value: v, label: tr(`topic.${v}`) })) },
  ];
  const menu = armed ? (
    <LibraryMenu
      label={tr("vocab.more")}
      learn10={tr("vocab.learn10")}
      random10={tr("vocab.random10")}
      disabled={!initial.total}
      onStudy={studyTen}
    />
  ) : (
    <Button variant="card" className="size-11 rounded-2xl" aria-label={tr("vocab.more")} onClick={() => setArmed(true)}>
      <MoreHorizontal className="size-[18px]" aria-hidden />
    </Button>
  );

  return (
    <ListFrame
      locale={locale}
      placeholder={tr("list.search.library")}
      filters={filters}
      facets={{ cefr: { ...levels, all: Object.values(levels).reduce((n, v) => n + v, 0) } }}
      state={{
        q: filter.q,
        filters: { ...(filter.cefr && { cefr: filter.cefr }), ...(filter.topic && { topic: filter.topic }) },
        page: 1,
        size: PAGE,
      }}
      total={initial.total}
      defaultSize={PAGE}
      toolbarExtra={menu}
      footer={
        <LoadMoreFooter
          shown={more.items.length}
          total={initial.total}
          batch={PAGE}
          pending={more.pending}
          failed={more.failed}
          onMore={more.more}
          locale={locale}
        />
      }
    >
      <ListGrid dense>
        {more.items.map((w) => (
          <WordCard key={w.id} word={w} locale={locale} />
        ))}
      </ListGrid>
    </ListFrame>
  );
}
