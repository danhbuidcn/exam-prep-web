"use client";

// A client component on purpose: the tab lists every group and root (~1,200 cards). As a server component each card
// was serialized as markup (1.1 MB on every navigation); as a client component only the compact data crosses the wire.
import Link from "next/link";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { GROUP_TYPES, type GroupCard, type GroupFilter, type GroupList, type GroupType, type OverviewWithAi, type RootCard } from "./group-types";
import { Chip } from "./parts";

const TYPE_TONE: Record<GroupType, string> = {
  root: "bg-warning/15 text-warning",
  topic: "bg-primary/10 text-primary-text",
  family: "bg-skill-l/12 text-skill-l",
  collocation: "bg-success/12 text-success",
  synonym: "bg-muted text-foreground",
};
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

const href = (type: GroupFilter, soon = false) => `/ielts/vocab?tab=groups${type === "all" ? "" : `&type=${type}`}${soon ? "&soon=1" : ""}`;

/** Type filter as light pills (links, so the filter lives in the URL). */
function TypeFilter({ value, locale }: { value: GroupFilter; locale: Locale }) {
  return (
    <nav aria-label={t(locale, "grp.typeFilter")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
      {(["all", ...GROUP_TYPES] as GroupFilter[]).map((type) => (
        <Link
          key={type}
          href={href(type)}
          aria-current={type === value ? "page" : undefined}
          className={cn(
            "inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm max-md:h-11",
            type === value ? "border-primary bg-primary/10 font-medium text-primary-text" : "border-border bg-card hover:bg-muted",
          )}
        >
          {t(locale, `grp.type.${type}`)}
        </Link>
      ))}
    </nav>
  );
}

function RootCardView({ root, locale }: { root: RootCard; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const pct = root.groupsTotal ? Math.round((root.groupsDone / root.groupsTotal) * 100) : 0;
  return (
    <Link href={`/ielts/vocab/root/${root.slug}`} className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[20px] border bg-card px-4 py-3.5 hover:bg-muted/50" data-testid="root-card">
      <b className="text-3xl font-bold text-warning">{root.form}{root.alt && <span className="ml-1.5 text-xl text-warning/70">{root.alt}</span>}</b>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{root.meaningVi}</span>
        <span className="block text-xs text-muted-foreground">{fill(tr("grp.words"), { n: root.wordCount })} · {fill(tr("grp.root.cardGroups"), { done: root.groupsDone, total: root.groupsTotal })}</span>
        <span className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden><i className="block h-full bg-success" style={{ width: `${pct}%` }} /></span>
      </span>
      <span className="inline-flex h-9 items-center rounded-xl border px-3 text-sm font-medium max-md:h-11">{tr("grp.root.view")}</span>
    </Link>
  );
}

function GroupCardView({ group, locale }: { group: GroupCard; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <Link
      href={`/ielts/vocab/group/${group.slug}`}
      className={cn("flex min-w-0 flex-col gap-1.5 rounded-[20px] border bg-card px-4 py-3.5 hover:bg-muted/50", group.status === "next" && "border-primary ring-1 ring-primary/30")}
      data-testid={`group-${group.status}`}
    >
      <span className="flex flex-wrap items-center gap-2">
        <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-medium", TYPE_TONE[group.type])}>{tr(`grp.type.${group.type}`)}</span>
        {group.status === "next" && <Chip>{tr("grp.next")}</Chip>}
        {group.status === "done" && <Chip tone="success">{tr("grp.done")}</Chip>}
      </span>
      <b className="text-base leading-snug">{locale === "vi" ? group.titleVi : group.titleEn}</b>
      <span className="text-xs text-muted-foreground">
        {locale === "vi" ? group.titleEn : group.titleVi} · {fill(tr("grp.words"), { n: group.wordCount })}
        {group.minutes ? ` · ${fill(tr("grp.minutes"), { n: group.minutes })}` : ""}
        {group.accuracy !== null ? ` · ${fill(tr("grp.accuracy"), { n: group.accuracy })}` : ""}
      </span>
    </Link>
  );
}

/** Tab "Nhóm từ": type filter, root cards, groups by level, and the collapsed "Sắp có" roots. */
export function GroupsTab({ list, type, soonOpen, locale }: { list: GroupList; type: GroupFilter; soonOpen: boolean; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const groups = list.groups.filter((g) => type === "all" || g.type === type);
  const showRoots = type === "all" || type === "root";
  const levels = LEVELS.filter((l) => groups.some((g) => g.cefr === l));
  return (
    <div className="flex flex-col gap-4">
      <TypeFilter value={type} locale={locale} />
      {showRoots && list.roots.map((r) => <RootCardView key={r.slug} root={r} locale={locale} />)}
      {levels.map((cefr) => (
        <section key={cefr} className="flex flex-col gap-2.5">
          <h2 className="text-sm font-semibold text-muted-foreground">{fill(tr("grp.level"), { cefr })}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {groups.filter((g) => g.cefr === cefr).map((g) => <GroupCardView key={g.slug} group={g} locale={locale} />)}
          </div>
        </section>
      ))}
      {!levels.length && !(showRoots && list.roots.length) && <p className="rounded-[20px] border bg-card px-4 py-8 text-center text-muted-foreground">{tr("grp.empty")}</p>}
      {showRoots && !!list.soonRoots.length && (
        <details open={soonOpen} className="rounded-[20px] border bg-card px-4 py-3" data-testid="soon">
          <summary className="min-h-9 cursor-pointer select-none font-medium">{fill(tr("grp.soon"), { n: list.soonRoots.length })}</summary>
          <ul className="mt-2 flex flex-wrap gap-2">
            {list.soonRoots.map((r) => (
              <li key={r.slug} className="rounded-full border px-3 py-1 text-sm text-muted-foreground">{fill(tr("grp.soonRoot"), { form: r.form, meaning: r.meaningVi })}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/** Right column (≥ 1280px): review schedule, progress, my words. */
export function GroupsRail({ overview, locale }: { overview: OverviewWithAi; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const max = Math.max(1, ...overview.upcoming);
  const card = "flex flex-col gap-2 rounded-[20px] border bg-card px-4 py-3.5";
  return (
    <aside className="hidden flex-col gap-3 xl:flex" aria-label={tr("grp.tab.groups")} data-testid="groups-rail">
      <section className={card}>
        <h3 className="text-sm font-bold">{tr("grp.rail.schedule")}</h3>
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
        <h3 className="text-sm font-bold">{tr("grp.rail.progress")}</h3>
        <p className="text-sm">{fill(tr("grp.rail.groupsDone"), { done: overview.groups.done, total: overview.groups.total })}</p>
        <span className="flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
          <i className="block h-full bg-success" style={{ width: `${overview.groups.total ? Math.round((overview.groups.done / overview.groups.total) * 100) : 0}%` }} />
        </span>
      </section>
      <section className={card}>
        <h3 className="text-sm font-bold">{tr("grp.rail.mine")}</h3>
        <p className="text-sm">{fill(tr("grp.rail.mineTotal"), { n: overview.mine.total })}</p>
        <p className="flex flex-wrap gap-1.5 text-xs">
          <Chip tone="success">{tr("grp.rail.mastered")} {overview.mine.mastered}</Chip>
          <Chip tone="warning">{tr("grp.rail.learning")} {overview.mine.learning}</Chip>
          <Chip tone="muted">{tr("grp.rail.fresh")} {overview.mine.fresh}</Chip>
        </p>
        <Link href="/ielts/vocab?tab=mine" className="text-sm font-medium text-primary-text hover:underline">{tr("grp.rail.openMine")}</Link>
      </section>
    </aside>
  );
}

