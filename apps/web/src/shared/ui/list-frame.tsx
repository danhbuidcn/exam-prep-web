"use client";

import { useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { FilterControl, SearchBox } from "./list-controls";
import { Pager } from "./list-pager";
import { useListNav, type ListFilterDef, type ListFrameState, type Patch } from "./use-list-nav";

export function ListFrame({
  locale,
  placeholder,
  filters = [],
  facets = {},
  state,
  total,
  defaultSize,
  paging = true,
  searchable = true,
  footer,
  empty,
  children,
  toolbarExtra,
  onFilterChange,
  onClear,
  collapseFilters,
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
  empty?: React.ReactNode;
  children: React.ReactNode;
  toolbarExtra?: React.ReactNode;
  onFilterChange?: (key: string, value: string) => void;
  onClear?: () => void;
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
            {tr("list.filter")}
            {chosen.length > 0 && ` · ${chosen.length}`}
          </button>
        )}
        {filters.length > 0 && (!collapseFilters || filtersOpen || chosen.length > 0) && (
          <div
            className={cn(
              "-mx-4 flex w-[calc(100%+2rem)] gap-3 overflow-x-auto scroll-fade-x px-4 pb-1 md:mx-0 md:w-auto md:flex-wrap md:items-end md:gap-x-4 md:gap-y-3 md:overflow-visible md:px-0 md:pb-0",
              collapseFilters && "basis-full",
            )}
          >
            {filters.map((f) => (
              <FilterControl
                key={f.key}
                def={f}
                value={state.filters[f.key] ?? "all"}
                counts={facets[f.key]}
                locale={locale}
                onPick={(v) => {
                  onFilterChange?.(f.key, v);
                  go({ filters: { [f.key]: v } });
                }}
              />
            ))}
          </div>
        )}
        {toolbarExtra}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span aria-live="polite" data-testid="list-count">
          {tr("list.results", { n: total.toLocaleString(locale) })}
        </span>
        {chosen.map((f) => {
          const value = state.filters[f.key];
          const label = f.options.find((o) => o.value === value)?.label ?? value;
          return (
            <span
              key={f.key}
              className="inline-flex h-7 items-center gap-1 rounded-full bg-primary/10 pl-3 pr-1 text-xs font-medium text-primary-text"
            >
              {f.label}: {label}
              <button
                type="button"
                aria-label={tr("list.removeFilter", { name: f.label })}
                onClick={() => {
                  onFilterChange?.(f.key, "all");
                  go({ filters: { [f.key]: "all" } });
                }}
                className="grid size-5 place-items-center rounded-full hover:bg-primary/15"
              >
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

      {footer ??
        (paging && total > 0 && (
          <Pager total={total} page={state.page} size={state.size} defaultSize={defaultSize} locale={locale} onGo={toTop} onSize={go} />
        ))}
    </div>
  );
}

function NoMatch({ q, locale, onClear }: { q: string; locale: Locale; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[20px] border bg-card px-6 py-10 text-center" data-testid="list-nomatch">
      <p className="text-muted-foreground">{q ? fill(t(locale, "list.noMatch"), { q }) : t(locale, "list.noMatchFilter")}</p>
      <button
        type="button"
        onClick={onClear}
        className="inline-flex h-11 items-center rounded-xl border bg-card px-4 text-sm font-medium hover:bg-muted"
      >
        {t(locale, "list.clear")}
      </button>
    </div>
  );
}
