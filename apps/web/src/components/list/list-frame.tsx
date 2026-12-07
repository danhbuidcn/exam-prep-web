"use client";

// Shared frame of every long list (docs/specs/design/lists.md): search box, filters, result line with chips,
// the list itself (dimmed while the next page loads) and the page bar. The state lives in the URL; the page is
// rendered on the server from the same parameters, so this component only edits the URL.
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { pageCount, pageNumbers, SIZE_MULTIPLIERS } from "@exam-prep/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface ListFilterDef {
  key: string;
  label: string;
  /** Choices without "all" (added in front). */
  options: { value: string; label: string }[];
  /** A filter that picks which list is shown (e.g. word type "root" → the roots list): no chip, and "Xoá bộ lọc" leaves it alone. */
  sticky?: boolean;
}

export interface ListFrameState {
  q: string;
  filters: Record<string, string>;
  page: number;
  size: number;
}

type Patch = { q?: string; filters?: Record<string, string>; page?: number; size?: number };

const SIZE_KEY = "ep:list-size-multiplier";
const DEBOUNCE_MS = 250;
// Next 15 production sometimes never commits a client navigation whose streamed RSC response has many rows (the URL and the list stay as they were).
// If the URL has not moved after this long, load the target page the plain way.
const NAV_FALLBACK_MS = 2000;

/** Edits the list state in the URL (keeps other keys such as `tab`); a change of search, filter or size goes back to page 1. */
export function useListNav() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [pending, start] = useTransition();
  const latest = useRef("");
  const go = useCallback(
    (patch: Patch) => {
      const next = new URLSearchParams(search.toString());
      const put = (key: string, value: string) => (value ? next.set(key, value) : next.delete(key));
      if (patch.q !== undefined) put("q", patch.q.trim());
      for (const [key, value] of Object.entries(patch.filters ?? {})) put(key, value === "all" ? "" : value);
      if (patch.size !== undefined) put("size", patch.size ? String(patch.size) : "");
      if (patch.page !== undefined) put("page", patch.page > 1 ? String(patch.page) : "");
      else if (patch.q !== undefined || patch.filters || patch.size !== undefined) next.delete("page");
      const qs = next.toString();
      const target = qs ? `${pathname}?${qs}` : pathname;
      const from = window.location.pathname + window.location.search;
      latest.current = target;
      start(() => router.replace(target, { scroll: false }));
      window.setTimeout(() => {
        if (latest.current === target && window.location.pathname + window.location.search === from && from !== target) window.location.replace(target);
      }, NAV_FALLBACK_MS);
    },
    [router, pathname, search],
  );
  return { go, pending, search };
}

function SearchBox({ value, placeholder, locale, onChange }: { value: string; placeholder: string; locale: Locale; onChange: (q: string) => void }) {
  const [text, setText] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The URL changed from outside (chip removed, "clear filters"): follow it.
  useEffect(() => setText(value), [value]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const push = (next: string) => {
    if (timer.current) clearTimeout(timer.current);
    if (next.trim() !== value) onChange(next);
  };
  return (
    <div role="search" className="relative min-w-0 flex-1 basis-full md:min-w-[220px] md:basis-[280px]">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        type="search"
        value={text}
        maxLength={60}
        autoComplete="off"
        placeholder={placeholder}
        aria-label={placeholder}
        data-testid="list-search"
        onChange={(e) => {
          setText(e.target.value);
          if (timer.current) clearTimeout(timer.current);
          const next = e.target.value;
          timer.current = setTimeout(() => push(next), DEBOUNCE_MS);
        }}
        onKeyDown={(e) => { if (e.key === "Enter") push(text); }}
        className="h-12 w-full rounded-xl border border-input bg-card pl-10 pr-11 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:h-11 md:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          aria-label={t(locale, "list.clearSearch")}
          onClick={() => { setText(""); push(""); }}
          className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted max-md:size-11"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  );
}

const selectClass = "h-11 max-w-[220px] min-w-0 rounded-[10px] border border-input bg-card pl-2.5 pr-7 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:h-9 md:text-sm";

function FilterControl({
  def, value, counts, locale, onPick,
}: { def: ListFilterDef; value: string; counts?: Record<string, number>; locale: Locale; onPick: (v: string) => void }) {
  const options = [{ value: "all", label: t(locale, "list.all") }, ...def.options];
  const countOf = (v: string) => counts?.[v];
  const dead = (v: string) => counts !== undefined && countOf(v) === 0 && v !== value;
  const text = (o: { value: string; label: string }) => (countOf(o.value) !== undefined ? `${o.label} · ${countOf(o.value)!.toLocaleString(locale)}` : o.label);
  // ≤ 5 values and ≤ 30 characters of labels: pills on 768+; everything else (and every filter on phones): native select.
  const pills = options.length <= 5 && options.reduce((n, o) => n + o.label.length, 0) <= 30;
  return (
    <div className="flex min-w-0 flex-none flex-col gap-1" role="group" aria-label={def.label} data-testid={`filter-${def.key}`}>
      <span className="text-xs font-medium leading-4 text-muted-foreground">{def.label}</span>
      {pills && (
        <div className="inline-flex gap-0.5 rounded-lg bg-muted p-[3px] max-md:hidden">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={o.value === value}
              disabled={dead(o.value)}
              onClick={() => onPick(o.value)}
              className={cn(
                "inline-flex min-h-8 items-center whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors disabled:opacity-40",
                o.value === value ? "bg-card text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {text(o)}
            </button>
          ))}
        </div>
      )}
      <select
        aria-label={def.label}
        value={value}
        onChange={(e) => onPick(e.target.value)}
        className={cn(selectClass, pills && "md:hidden")}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={dead(o.value)}>{text(o)}</option>
        ))}
      </select>
    </div>
  );
}

function Pager({ total, page, size, defaultSize, locale, onGo, onSize }: { total: number; page: number; size: number; defaultSize: number; locale: Locale; onGo: (patch: Patch) => void; onSize: (patch: Patch) => void }) {
  const pages = pageCount(total, size);
  const tr = (key: string, vars: Record<string, string | number> = {}) => fill(t(locale, key), vars);
  // The chosen page size is kept per device and applied to every paged list.
  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem(SIZE_KEY));
      const wanted = defaultSize * (SIZE_MULTIPLIERS.includes(stored as 1 | 2 | 4) ? stored : 1);
      const hasSize = new URLSearchParams(window.location.search).has("size");
      if (!hasSize && wanted !== defaultSize && wanted !== size) onSize({ size: wanted });
    } catch {
      // storage blocked: default size
    }
    // run once per list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (pages <= 1 && size === defaultSize) return null;
  const cur = Math.min(page, pages);
  const nav = "grid size-9 place-items-center rounded-lg border text-sm disabled:opacity-40 max-md:size-11";
  return (
    <nav aria-label={tr("list.pagination")} className="sticky bottom-0 z-[2] flex items-center justify-between gap-3 border-t bg-background/95 py-2.5 shadow-[0_-8px_16px_-12px_rgba(0,0,0,.25)] backdrop-blur max-md:justify-center" data-testid="list-pager">
      <span className="flex-1 text-sm text-muted-foreground max-md:hidden">{tr("list.items", { n: total.toLocaleString(locale) })}</span>
      <span className="flex items-center gap-1">
        <button type="button" className={cn(nav, "bg-card hover:bg-muted")} disabled={cur <= 1} aria-label={tr("list.prev")} onClick={() => onGo({ page: cur - 1 })}>
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <span className="md:hidden px-3 text-sm tabular-nums" data-testid="page-compact">{tr("list.pageOf", { page: cur, pages })}</span>
        <span className="flex items-center gap-1 max-md:hidden">
          {pageNumbers(cur, pages).map((n, i) =>
            n === "…" ? (
              <span key={`gap${i}`} aria-hidden className="px-1 text-muted-foreground">…</span>
            ) : (
              <button
                key={n}
                type="button"
                aria-label={tr("list.page", { n })}
                aria-current={n === cur ? "page" : undefined}
                onClick={() => onGo({ page: n })}
                className={cn(nav, "min-w-9 px-2 tabular-nums", n === cur ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}
              >
                {n}
              </button>
            ),
          )}
        </span>
        <button type="button" className={cn(nav, "bg-card hover:bg-muted")} disabled={cur >= pages} aria-label={tr("list.next")} onClick={() => onGo({ page: cur + 1 })}>
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </span>
      <select
        aria-label={tr("list.size")}
        value={size}
        onChange={(e) => {
          const next = Number(e.target.value);
          try { localStorage.setItem(SIZE_KEY, String(next / defaultSize)); } catch { /* storage blocked */ }
          onSize({ size: next === defaultSize ? 0 : next });
        }}
        className="ml-auto h-9 max-w-[140px] flex-1 rounded-[10px] border border-input bg-card px-2 text-sm max-md:hidden"
      >
        {SIZE_MULTIPLIERS.map((m) => <option key={m} value={defaultSize * m}>{tr("list.perPage", { n: defaultSize * m })}</option>)}
      </select>
    </nav>
  );
}

/**
 * Toolbar + result line + list + footer. `children` is the list (a server-rendered grid, or a client list for the "Thêm" kind).
 * `footer` replaces the page bar (the "Xem thêm" button of the "Thêm" kind); `paging: false` hides the bar.
 */
export function ListFrame({
  locale, placeholder, filters = [], facets = {}, state, total, defaultSize, paging = true, searchable = true, footer, empty, children, toolbarExtra, onFilterChange, onClear, collapseFilters,
}: {
  locale: Locale;
  placeholder: string;
  filters?: ListFilterDef[];
  facets?: Record<string, Record<string, number>>;
  state: ListFrameState;
  total: number;
  defaultSize: number;
  paging?: boolean;
  searchable?: boolean;
  footer?: React.ReactNode;
  /** Shown instead of the list when there are no results (default: "no results for …" + clear button; the toolbar stays). */
  empty?: React.ReactNode;
  children: React.ReactNode;
  toolbarExtra?: React.ReactNode;
  /** Called after the user picks a filter value (e.g. to remember it on this device). */
  onFilterChange?: (key: string, value: string) => void;
  /** Called when the user clears the search and filters. */
  onClear?: () => void;
  /** One row on top (rule 5 of the new look): the filters hide behind a "Lọc" button, open while one is chosen. */
  collapseFilters?: boolean;
}) {
  const { go, pending } = useListNav();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const tr = (key: string, vars: Record<string, string | number> = {}) => fill(t(locale, key), vars);
  const chosen = filters.filter((f) => !f.sticky && state.filters[f.key]);
  const any = Boolean(state.q) || chosen.length > 0;
  const clearAll = () => {
    onClear?.();
    go({ q: "", filters: Object.fromEntries(filters.filter((f) => !f.sticky).map((f) => [f.key, "all"])) });
  };
  const toTop = (patch: Patch) => {
    frame.current?.scrollIntoView({ block: "start" });
    go(patch);
  };
  return (
    <div ref={frame} className="flex scroll-mt-4 flex-col gap-3" data-testid="list-frame">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        {searchable && <SearchBox value={state.q} placeholder={placeholder} locale={locale} onChange={(q) => go({ q })} />}
        {collapseFilters && filters.length > 0 && (
          <button
            type="button"
            aria-expanded={filtersOpen || chosen.length > 0}
            data-testid="filters-toggle"
            onClick={() => setFiltersOpen((open) => !open)}
            className="inline-flex h-12 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-medium hover:bg-muted md:h-11"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            {tr("list.filter")}{chosen.length > 0 && ` · ${chosen.length}`}
          </button>
        )}
        {filters.length > 0 && (!collapseFilters || filtersOpen || chosen.length > 0) && (
          <div className={cn("-mx-4 flex w-[calc(100%+2rem)] gap-3 overflow-x-auto scroll-fade-x px-4 pb-1 md:mx-0 md:w-auto md:flex-wrap md:items-end md:gap-x-4 md:gap-y-3 md:overflow-visible md:px-0 md:pb-0", collapseFilters && "basis-full")}>
            {filters.map((f) => (
              <FilterControl key={f.key} def={f} value={state.filters[f.key] ?? "all"} counts={facets[f.key]} locale={locale} onPick={(v) => { onFilterChange?.(f.key, v); go({ filters: { [f.key]: v } }); }} />
            ))}
          </div>
        )}
        {toolbarExtra}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span aria-live="polite" data-testid="list-count">{tr("list.results", { n: total.toLocaleString(locale) })}</span>
        {chosen.map((f) => {
          const value = state.filters[f.key];
          const label = f.options.find((o) => o.value === value)?.label ?? value;
          return (
            <span key={f.key} className="inline-flex h-7 items-center gap-1 rounded-full bg-primary/10 pl-3 pr-1 text-xs font-medium text-primary-text">
              {f.label}: {label}
              <button type="button" aria-label={tr("list.removeFilter", { name: f.label })} onClick={() => { onFilterChange?.(f.key, "all"); go({ filters: { [f.key]: "all" } }); }} className="grid size-5 place-items-center rounded-full hover:bg-primary/15">
                <X className="size-3" aria-hidden />
              </button>
            </span>
          );
        })}
        {any && (
          <button type="button" className="text-sm font-medium text-primary-text hover:underline max-md:min-h-11" onClick={clearAll}>
            {tr("list.clear")}
          </button>
        )}
      </div>

      <div aria-busy={pending} className={cn("transition-opacity", pending && "opacity-60")}>
        {total === 0 ? (empty ?? <NoMatch q={state.q} locale={locale} onClear={clearAll} />) : children}
      </div>

      {footer ?? (paging && total > 0 && <Pager total={total} page={state.page} size={state.size} defaultSize={defaultSize} locale={locale} onGo={toTop} onSize={go} />)}
    </div>
  );
}

/** Empty result of a search or filter: message plus "Xoá bộ lọc". */
function NoMatch({ q, locale, onClear }: { q: string; locale: Locale; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[20px] border bg-card px-6 py-10 text-center" data-testid="list-nomatch">
      <p className="text-muted-foreground">{q ? fill(t(locale, "list.noMatch"), { q }) : t(locale, "list.noMatchFilter")}</p>
      <button type="button" onClick={onClear} className="inline-flex h-11 items-center rounded-xl border bg-card px-4 text-sm font-medium hover:bg-muted">
        {t(locale, "list.clear")}
      </button>
    </div>
  );
}
