"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { BookOpen, Bookmark, Download, Globe, Headphones, Mic, PenLine, Search, Volume2, type LucideIcon } from "lucide-react";
import type { ShadowKind, ShadowLesson } from "@exam-prep/core";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CEFR_LEVELS, mmss, plain, useLocalState } from "./shared";

const KINDS: ShadowKind[] = ["news", "conversation", "story", "lesson", "pronunciation", "speaking_mock"];
type Tab = "all" | ShadowKind | "saved" | "user";
const TABS: Tab[] = ["all", ...KINDS, "saved", "user"];
const ICON: Record<ShadowKind, LucideIcon> = { news: Globe, conversation: Headphones, story: BookOpen, lesson: PenLine, pronunciation: Volume2, speaking_mock: Mic };
const TINT: Record<ShadowKind, string> = {
  news: "var(--skill-l)",
  conversation: "var(--skill-s)",
  story: "var(--skill-r)",
  lesson: "var(--skill-w)",
  pronunciation: "var(--primary-text)",
  speaking_mock: "var(--skill-s)",
};

const chipCls = (on: boolean) =>
  cn("inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm font-medium max-md:min-h-11", on ? "border-primary bg-primary/10 text-primary-text" : "bg-card hover:border-primary/60");

/** F1: the shadowing library. Filters live in the URL; level and saved lessons are kept on this device. */
export function ShadowingLibrary({ items, locale }: { items: ShadowLesson[]; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const params = useSearchParams();
  const tab = (TABS as string[]).includes(params.get("kind") ?? "") ? (params.get("kind") as Tab) : "all";
  const q = params.get("q") ?? "";
  const short = params.get("short") === "1";
  const sort = params.get("sort") ?? "new";
  const part = params.get("part") ?? "all";
  const [savedLevel, setSavedLevel] = useLocalState<string>("shadowing:level", "all");
  const level = params.get("level") ?? savedLevel;
  const [saved, setSaved] = useLocalState<string[]>("shadowing:saved", []);
  const [query, setQuery] = useState(q);

  const go = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(`/ielts/shadowing${qs ? `?${qs}` : ""}`, { scroll: false });
  };
  const tabHref = (k: Tab) => {
    const next = new URLSearchParams();
    if (k !== "all") next.set("kind", k);
    if (params.get("level")) next.set("level", params.get("level")!);
    if (q) next.set("q", q);
    const qs = next.toString();
    return `/ielts/shadowing${qs ? `?${qs}` : ""}`;
  };

  const counts = useMemo(() => {
    const n: Record<string, number> = { all: items.length, saved: saved.filter((id) => items.some((x) => x.id === id)).length, user: 0 };
    for (const x of items) n[x.kind] = (n[x.kind] ?? 0) + 1;
    return n;
  }, [items, saved]);

  const list = useMemo(() => {
    const key = plain(q);
    const out = items.filter((x) => {
      if (tab === "user") return false;
      if (tab === "saved" ? !saved.includes(x.id) : tab !== "all" && x.kind !== tab) return false;
      if (level !== "all" && x.cefr !== level) return false;
      if (short && x.seconds > 300) return false;
      if (part !== "all" && String(x.part) !== part) return false;
      if (key && !plain(`${x.title} ${x.category}`).includes(key)) return false;
      return true;
    });
    if (sort === "short") out.sort((a, b) => a.seconds - b.seconds);
    else if (sort === "level") out.sort((a, b) => CEFR_LEVELS.indexOf(a.cefr) - CEFR_LEVELS.indexOf(b.cefr));
    return out;
  }, [items, tab, saved, level, short, part, q, sort]);

  const toggleSave = (x: ShadowLesson) => {
    const on = saved.includes(x.id);
    setSaved(on ? saved.filter((id) => id !== x.id) : [...saved, x.id]);
    toast(tr(on ? "s6.sh.unsaved" : "s6.sh.saved"));
  };
  const setLevel = (l: string) => {
    setSavedLevel(l);
    go({ level: l === "all" ? null : l });
  };
  const clear = () => {
    setSavedLevel("all");
    setQuery("");
    router.replace("/ielts/shadowing");
  };

  const playerQuery = () => {
    const next = new URLSearchParams();
    if (tab !== "all") next.set("kind", tab);
    if (params.get("level")) next.set("level", params.get("level")!);
    const qs = next.toString();
    return qs ? `?${qs}` : "";
  };
  const card = (x: ShadowLesson) => <LessonCard key={x.id} item={x} locale={locale} saved={saved.includes(x.id)} onSave={() => toggleSave(x)} href={`/ielts/shadowing/${x.id}${playerQuery()}`} />;

  let body: React.ReactNode;
  if (tab === "all" && !q && list.length) {
    body = KINDS.map((k) => {
      const rows = list.filter((x) => x.kind === k);
      if (!rows.length) return null;
      return (
        <section key={k} className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">{tr(`s6.sh.kind.${k}`)}</h2>
            <Link href={tabHref(k)} className="text-sm font-medium text-primary-text hover:underline">{tr("s6.sh.seeAll")}</Link>
          </div>
          <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
            {rows.slice(0, 10).map((x) => <div key={x.id} className="w-[220px] shrink-0 snap-start">{card(x)}</div>)}
          </div>
        </section>
      );
    });
  } else if (list.length) {
    body = <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{list.map(card)}</div>;
  } else if (tab === "saved") {
    body = <Empty icon={Bookmark} title={tr("s6.sh.emptySavedTitle")} desc={tr("s6.sh.emptySaved")} action={<Button variant="outline" render={<Link href="/ielts/shadowing" />}>{tr("s6.sh.seeAllLessons")}</Button>} />;
  } else if (tab === "user") {
    body = <Empty icon={Download} title={tr("s6.sh.emptyUserTitle")} desc={tr("s6.sh.emptyUser")} />;
  } else {
    body = <Empty icon={Search} title={tr("s6.sh.emptyFilter")} action={<Button variant="outline" onClick={clear}>{tr("s6.sh.clearFilter")}</Button>} />;
  }

  return (
    <div className="space-y-4">
      <h1 className="sr-only">{tr("s6.sh.title")}</h1>
      <p className="text-muted-foreground">{tr("s6.sh.lead")}</p>
      <form
        role="search"
        className="max-w-[480px]"
        onSubmit={(e) => {
          e.preventDefault();
          go({ q: query.trim() || null });
        }}
      >
        <label className="flex min-h-12 items-center gap-2 rounded-xl border bg-card px-3 focus-within:border-primary">
          <Search className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr("s6.sh.search")} aria-label={tr("s6.sh.search")} className="min-w-0 flex-1 bg-transparent outline-none" />
        </label>
      </form>
      <nav aria-label={tr("s6.sh.kinds")} className="-mx-1 overflow-x-auto px-1">
        <div className="inline-flex gap-0.5 rounded-lg bg-muted p-[3px]">
          {TABS.map((k) => (
            <Link
              key={k}
              href={tabHref(k)}
              aria-current={tab === k ? "page" : undefined}
              className={cn("inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium max-md:min-h-11", tab === k ? "bg-card text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-muted-foreground hover:text-foreground")}
            >
              {tr(`s6.sh.kind.${k}`)} <small className="text-xs text-muted-foreground tabular-nums">{counts[k] ?? 0}</small>
            </Link>
          ))}
        </div>
      </nav>
      <div role="radiogroup" aria-label={tr("s6.sh.level")} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {["all", ...CEFR_LEVELS].map((l) => (
          <button key={l} type="button" role="radio" aria-checked={level === l} onClick={() => setLevel(l)} className={chipCls(level === l)}>
            {l === "all" ? tr("s6.sh.allLevels") : l}
          </button>
        ))}
      </div>
      {tab !== "all" && tab !== "user" && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" role="switch" aria-checked={short} onClick={() => go({ short: short ? null : "1" })} className={chipCls(short)}>
            {tr("s6.sh.short")}
          </button>
          <Segmented label={tr("s6.sh.sort")} value={sort} options={[["new", tr("s6.sh.sort.new")], ["short", tr("s6.sh.sort.short")], ["level", tr("s6.sh.sort.level")]]} onChange={(v) => go({ sort: v === "new" ? null : v })} />
          {tab === "speaking_mock" && (
            <Segmented label={tr("s6.sh.part")} value={part} options={[["all", tr("s6.sh.allParts")], ["1", "Part 1"], ["2", "Part 2"], ["3", "Part 3"]]} onChange={(v) => go({ part: v === "all" ? null : v })} />
          )}
        </div>
      )}
      <div className="space-y-6">{body}</div>
    </div>
  );
}

function LessonCard({ item, locale, saved, onSave, href }: { item: ShadowLesson; locale: Locale; saved: boolean; onSave: () => void; href: string }) {
  const tr = (key: string) => t(locale, key);
  const Icon = ICON[item.kind];
  return (
    <article className="relative overflow-hidden rounded-2xl border bg-card" style={{ ["--k" as string]: TINT[item.kind] }}>
      <Link href={href} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="relative flex h-24 items-center justify-center text-[var(--k)]" style={{ background: "color-mix(in srgb, var(--k) 14%, var(--card))" }}>
          <Icon className="size-8" aria-hidden />
          <span className="absolute left-2.5 top-2.5 rounded-full bg-card px-2 py-0.5 text-xs font-semibold text-foreground">{item.cefr}</span>
          <span className="absolute bottom-2 right-2.5 rounded-md bg-foreground/80 px-1.5 text-xs font-semibold tabular-nums text-background">{mmss(item.seconds)}</span>
        </span>
        <span className="flex min-h-[84px] flex-col gap-1 p-3.5">
          <b className="line-clamp-2 text-[15px] leading-snug">{item.title}</b>
          <small className="mt-auto truncate text-xs text-muted-foreground">{[fill(tr("s6.sh.sentences"), { n: item.sentences }), item.category].filter(Boolean).join(" · ")}</small>
        </span>
      </Link>
      <button
        type="button"
        onClick={onSave}
        aria-pressed={saved}
        aria-label={fill(tr(saved ? "s6.sh.unsave" : "s6.sh.save"), { name: item.title })}
        className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full bg-card/95 text-muted-foreground shadow-sm hover:text-primary-text"
      >
        <Bookmark className={cn("size-[18px]", saved && "fill-current text-primary-text")} aria-hidden />
      </button>
    </article>
  );
}

function Empty({ icon: Icon, title, desc, action }: { icon: LucideIcon; title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-3xl border bg-card px-6 py-14 text-center">
      <Icon className="size-8 text-muted-foreground" aria-hidden />
      <p className="text-lg font-semibold">{title}</p>
      {desc && <p className="max-w-md text-sm text-muted-foreground">{desc}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
