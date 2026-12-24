"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { t, type Locale } from "@exam-prep/i18n";
import { cn, fill } from "@/shared/lib";
import type { LessonStatus, TopicList as Data, TopicSummary } from "../model/types";

const GROUPS = ["greetings", "health", "shopping", "travel", "food", "work", "home", "social", "fun"];
const STATUSES: LessonStatus[] = ["new", "doing", "done"];
const LEVELS = ["A1", "A2"];

const PAGE_SIZE = 10;
const navBtn = "grid size-9 place-items-center rounded-lg border bg-card text-sm hover:bg-muted disabled:opacity-40 max-md:size-11";
const bar = { new: "bg-muted", doing: "bg-primary/50", done: "bg-primary" };

export const topicStatus = (topic: TopicSummary): LessonStatus => {
  const all = topic.lessons.map((l) => l.status);
  if (all.length && all.every((s) => s === "done")) return "done";
  return all.every((s) => s === "new") ? "new" : "doing";
};

function Chips({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (v: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-xs font-medium text-muted-foreground">{label}</span>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "min-h-8 rounded-full border px-3 text-sm max-md:min-h-11",
            value === v ? "border-primary bg-primary/10 font-medium text-primary-text" : "text-muted-foreground hover:bg-muted",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export function TopicList({ data, locale }: { data: Data; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [status, setStatus] = useState("all");
  const [group, setGroup] = useState("all");
  const [level, setLevel] = useState("all");
  const [q, setQ] = useState("");
  const fromUrl = Number(useSearchParams().get("page"));
  const [page, setPage] = useState(Math.max(1, fromUrl || 1));
  const name = (it: TopicSummary) => (locale === "vi" && it.titleVi ? it.titleVi : it.title);
  const all: [string, string] = ["all", tr("topics.all")];
  const shown = useMemo(
    () =>
      data.items.filter(
        (it) =>
          (status === "all" || topicStatus(it) === status) &&
          (group === "all" || it.group === group) &&
          (level === "all" || it.cefr === level) &&
          (!q.trim() || `${it.title} ${it.titleVi ?? ""}`.toLowerCase().includes(q.trim().toLowerCase())),
      ),
    [data.items, status, group, level, q],
  );
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const go = (n: number) => {
    setPage(n);
    const url = new URL(window.location.href);
    if (n > 1) url.searchParams.set("page", String(n));
    else url.searchParams.delete("page");
    window.history.replaceState(null, "", url);
    window.scrollTo?.({ top: 0 });
  };
  const filter = (set: (v: string) => void) => (v: string) => {
    set(v);
    go(1);
  };

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          go(1);
        }}
        placeholder={tr("topics.search")}
        aria-label={tr("topics.search")}
        className="h-10 w-full rounded-lg border bg-card px-3 text-sm"
      />
      <div className="space-y-2">
        <Chips
          label={tr("topics.fStatus")}
          value={status}
          onChange={filter(setStatus)}
          options={[all, ...STATUSES.map((s): [string, string] => [s, tr(`topics.status.${s}`)])]}
        />
        <Chips
          label={tr("topics.fGroup")}
          value={group}
          onChange={filter(setGroup)}
          options={[all, ...GROUPS.map((g): [string, string] => [g, tr(`topics.group.${g}`)])]}
        />
        <Chips
          label={tr("topics.fLevel")}
          value={level}
          onChange={filter(setLevel)}
          options={[all, ...LEVELS.map((l): [string, string] => [l, l])]}
        />
      </div>
      {shown.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">{tr("topics.empty")}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE).map((it) => (
            <li key={it.id}>
              <Link
                href={`/ielts/topics/${it.id}`}
                className="flex h-full min-w-0 flex-col gap-2 rounded-2xl border bg-card p-4 hover:bg-muted/40"
              >
                <div className="flex items-center gap-2">
                  <h2 className="min-w-0 truncate font-semibold">{name(it)}</h2>
                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary-text">{it.cefr}</span>
                </div>
                <p className="text-sm text-muted-foreground">{tr(`topics.group.${it.group}`)}</p>
                <div className="flex gap-1" aria-label={tr(`topics.status.${topicStatus(it)}`)}>
                  {it.lessons.map((l, i) => (
                    <span key={i} className={cn("h-1.5 flex-1 rounded-full", bar[l.status])} />
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label={tr("list.pagination")} className="flex items-center justify-center gap-2" data-testid="topics-pager">
          <button type="button" disabled={cur <= 1} aria-label={tr("list.prev")} onClick={() => go(cur - 1)} className={navBtn}>
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <span className="px-3 text-sm tabular-nums">{fill(tr("list.pageOf"), { page: cur, pages })}</span>
          <button type="button" disabled={cur >= pages} aria-label={tr("list.next")} onClick={() => go(cur + 1)} className={navBtn}>
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </nav>
      )}
    </div>
  );
}
