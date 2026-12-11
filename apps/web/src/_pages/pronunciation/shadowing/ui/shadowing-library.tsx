"use client";

import Link from "next/link";
import { Bookmark, Download } from "lucide-react";
import type { ShadowLesson } from "@exam-prep/core";
import { Button, ListFrame, LoadMoreFooter, type ListFilterDef } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import { CEFR_LEVELS } from "@/features/shadowing";
import { OwnAudioForm } from "./own-audio-form";
import { Empty, LessonCard } from "./lesson-card";
import { KindControls } from "./kind-controls";
import { KINDS, PAGE, useShadowingFilters } from "../model/use-shadowing-filters";

export function ShadowingLibrary({ items, locale }: { items: ShadowLesson[]; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const view = useShadowingFilters(items, locale);
  const { tab, q, level, topic, setSavedLevel, saved, shown, setShown, categories, tabHref, list, toggleSave, playerQuery } = view;

  const card = (x: ShadowLesson) => (
    <LessonCard
      key={x.id}
      item={x}
      locale={locale}
      own={x.kind === "user"}
      saved={saved.includes(x.id)}
      onSave={() => toggleSave(x)}
      href={`/ielts/shadowing/${x.id}${playerQuery()}`}
    />
  );

  const carousels = tab === "all" && !q && list.length > 0;
  let body: React.ReactNode;
  if (carousels) {
    body = KINDS.map((k) => {
      const rows = list.filter((x) => x.kind === k);
      if (!rows.length) return null;
      return (
        <section key={k} className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">{tr(`shadowing.kind.${k}`)}</h2>
            <Link href={tabHref(k)} className="text-sm font-medium text-primary-text hover:underline">
              {tr("shadowing.seeAll")}
            </Link>
          </div>
          <div className="-mx-1 flex snap-x gap-3 overflow-x-auto scroll-fade-x px-1 pb-2">
            {rows.slice(0, 10).map((x) => (
              <div key={x.id} className="w-[220px] shrink-0 snap-start">
                {card(x)}
              </div>
            ))}
          </div>
        </section>
      );
    });
  } else {
    body = (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" data-testid="list-grid">
        {list.slice(0, shown).map(card)}
      </div>
    );
  }

  const empty =
    tab === "saved" ? (
      <Empty
        icon={Bookmark}
        title={tr("shadowing.emptySavedTitle")}
        desc={tr("shadowing.emptySaved")}
        action={
          <Button variant="outline" nativeButton={false} render={<Link href="/ielts/shadowing" />}>
            {tr("shadowing.seeAllLessons")}
          </Button>
        }
      />
    ) : tab === "user" ? (
      <Empty
        icon={Download}
        title={tr("shadowing.emptyUserTitle")}
        desc={tr("shadowing.emptyUser")}
        action={<OwnAudioForm locale={locale} />}
      />
    ) : undefined;

  const filters: ListFilterDef[] = [
    { key: "level", label: tr("list.f.level"), options: CEFR_LEVELS.map((l) => ({ value: l, label: l })) },
    { key: "topic", label: tr("list.f.topic"), options: categories.map((c) => ({ value: c, label: c })) },
  ];

  return (
    <div className="space-y-4">
      <h1 className="sr-only">{tr("shadowing.title")}</h1>
      <p className="text-muted-foreground">{tr("shadowing.lead")}</p>
      <ListFrame
        locale={locale}
        placeholder={tr("shadowing.search")}
        filters={filters}
        state={{ q, filters: { ...(level !== "all" && { level }), ...(topic !== "all" && { topic }) }, page: 1, size: PAGE }}
        total={list.length}
        defaultSize={PAGE}
        empty={empty}
        onFilterChange={(key, value) => key === "level" && setSavedLevel(value)}
        onClear={() => setSavedLevel("all")}
        paging={false}
        footer={
          carousels ? undefined : (
            <LoadMoreFooter
              shown={Math.min(shown, list.length)}
              total={list.length}
              batch={PAGE}
              pending={false}
              failed={false}
              onMore={() => setShown(shown + PAGE)}
              locale={locale}
            />
          )
        }
      >
        <div className="space-y-4">
          <KindControls filters={view} locale={locale} />
          <div className="space-y-6">{body}</div>
        </div>
      </ListFrame>
    </div>
  );
}
