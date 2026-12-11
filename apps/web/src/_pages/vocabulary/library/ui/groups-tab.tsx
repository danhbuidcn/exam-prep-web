import Link from "next/link";
import type { ListResult } from "@exam-prep/shared";
import { ListFrame, type ListFilterDef } from "@/shared/ui";
import { ListCard, ListGrid } from "@/shared/ui";
import { frameStateOf, levelOptions } from "@/shared/lib";
import { TOPICS } from "@/shared/config";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { GROUP_TYPES, type GroupCard, type OverviewWithAi, type RootCard } from "@/features/vocabulary";
import { Chip } from "@/features/vocabulary";

export const GROUPS_PAGE_SIZE = 12;

export type GroupsView = { mode: "groups"; result: ListResult<GroupCard> } | { mode: "roots"; result: ListResult<RootCard> };

function groupFilters(view: GroupsView, locale: Locale): ListFilterDef[] {
  const tr = (key: string) => t(locale, key);
  const type: ListFilterDef = {
    key: "type",
    label: tr("list.f.type"),
    options: GROUP_TYPES.filter((v) => v !== "root").map((v) => ({ value: v, label: tr(`wordGroups.type.${v}`) })),
  };
  const cefr: ListFilterDef = { key: "cefr", label: tr("list.f.cefr"), options: levelOptions(["A1", "A2", "B1", "B2", "C1"]) };
  if (view.mode === "roots") {
    return [
      cefr,
      { key: "status", label: tr("list.f.status"), options: ["new", "doing", "done"].map((v) => ({ value: v, label: tr(`list.s.${v}`) })) },
    ];
  }
  return [
    type,
    cefr,
    { key: "topic", label: tr("list.f.topic"), options: [...TOPICS, "general"].map((v) => ({ value: v, label: tr(`topic.${v}`) })) },
    { key: "status", label: tr("list.f.status"), options: ["new", "done"].map((v) => ({ value: v, label: tr(`list.s.${v}`) })) },
  ];
}

function RootItem({ root, locale }: { root: RootCard; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <ListCard
      kick={tr("wordGroups.type.root")}
      chip={root.cefr}
      chipTone="success"
      title={root.alt ? `${root.form} / ${root.alt}` : root.form}
      sub={root.meaningVi}
      meta={[
        fill(tr("wordGroups.words"), { n: root.wordCount }),
        fill(tr("wordGroups.root.cardGroups"), { done: root.groupsDone, total: root.groupsTotal }),
      ]}
      href={`/ielts/vocab/root/${root.slug}`}
      action={tr("wordGroups.root.view")}
    />
  );
}

function GroupItem({ group, locale }: { group: GroupCard; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const done = group.status === "done";
  return (
    <ListCard
      kick={group.type === "topic" ? group.cefr : `${group.cefr} · ${tr(`wordGroups.type.${group.type}`)}`}
      chip={done ? tr("wordGroups.done") : group.status === "next" ? tr("wordGroups.next") : undefined}
      chipTone={done ? "success" : "primary"}
      highlight={group.status === "next"}
      title={locale === "vi" ? group.titleVi : group.titleEn}
      sub={locale === "vi" ? group.titleEn : group.titleVi}
      meta={[
        ...(group.rootSlug ? [fill(tr("wordGroups.ofRoot"), { root: group.rootSlug })] : []),
        fill(tr("wordGroups.words"), { n: group.wordCount }),
        ...(group.minutes ? [fill(tr("wordGroups.minutes"), { n: group.minutes })] : []),
        ...(group.accuracy !== null ? [fill(tr("wordGroups.accuracy"), { n: group.accuracy })] : []),
      ]}
      href={`/ielts/vocab/group/${group.slug}`}
      action={done ? tr("list.relearn") : tr("list.learn")}
    />
  );
}

export function GroupsTab({ view, locale }: { view: GroupsView; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { result } = view;
  const { type: typeCounts, ...otherFacets } = result.facets;
  const facets =
    view.mode === "groups"
      ? { ...otherFacets, type: Object.fromEntries(Object.entries(typeCounts ?? {}).filter(([key]) => key !== "root")) }
      : otherFacets;
  return (
    <ListFrame
      locale={locale}
      placeholder={tr(view.mode === "roots" ? "list.search.roots" : "list.search.groups")}
      filters={groupFilters(view, locale)}
      facets={facets}
      state={frameStateOf(result, GROUPS_PAGE_SIZE)}
      total={result.total}
      defaultSize={GROUPS_PAGE_SIZE}
      collapseFilters
    >
      <ListGrid>
        {view.mode === "roots"
          ? (view.result.items as RootCard[]).map((r) => <RootItem key={r.slug} root={r} locale={locale} />)
          : (view.result.items as GroupCard[]).map((g) => <GroupItem key={g.slug} group={g} locale={locale} />)}
      </ListGrid>
    </ListFrame>
  );
}

export function GroupsRail({ overview, locale }: { overview: OverviewWithAi; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const max = Math.max(1, ...overview.upcoming);
  const card = "flex flex-col gap-2 rounded-[20px] border bg-card px-4 py-3.5";
  return (
    <aside
      className="hidden flex-col gap-3 xl:sticky xl:top-8 xl:flex xl:self-start"
      aria-label={tr("wordGroups.tab.groups")}
      data-testid="groups-rail"
    >
      <section className={card}>
        <h3 className="text-sm font-bold">{tr("wordGroups.rail.schedule")}</h3>
        <ul className="flex items-end gap-1.5" aria-hidden>
          {overview.upcoming.map((n, i) => (
            <li key={i} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[11px] tabular-nums text-muted-foreground">{n}</span>
              <span className="w-full rounded bg-primary/70" style={{ height: `${6 + (n / max) * 44}px` }} />
              <span className="text-[10px] text-muted-foreground">{i === 0 ? "0" : `+${i}`}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className={card}>
        <h3 className="text-sm font-bold">{tr("wordGroups.rail.progress")}</h3>
        <p className="text-sm">{fill(tr("wordGroups.rail.groupsDone"), { done: overview.groups.done, total: overview.groups.total })}</p>
        <span className="flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
          <i
            className="block h-full bg-success"
            style={{ width: `${overview.groups.total ? Math.round((overview.groups.done / overview.groups.total) * 100) : 0}%` }}
          />
        </span>
      </section>
      <section className={card}>
        <h3 className="text-sm font-bold">{tr("wordGroups.rail.mine")}</h3>
        <p className="text-sm">{fill(tr("wordGroups.rail.mineTotal"), { n: overview.mine.total })}</p>
        <p className="flex flex-wrap gap-1.5 text-xs">
          <Chip tone="success">
            {tr("wordGroups.rail.mastered")} {overview.mine.mastered}
          </Chip>
          <Chip tone="warning">
            {tr("wordGroups.rail.learning")} {overview.mine.learning}
          </Chip>
          <Chip tone="muted">
            {tr("wordGroups.rail.fresh")} {overview.mine.fresh}
          </Chip>
        </p>
        <Link href="/ielts/vocab?tab=mine" className="text-sm font-medium text-primary-text hover:underline">
          {tr("wordGroups.rail.openMine")}
        </Link>
      </section>
    </aside>
  );
}
