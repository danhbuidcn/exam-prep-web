"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { pageCount, pageNumbers, SIZE_MULTIPLIERS } from "@exam-prep/shared";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { Patch } from "./use-list-nav";

const SIZE_KEY = "ep:list-size-multiplier";

export function Pager({
  total,
  page,
  size,
  defaultSize,
  locale,
  onGo,
  onSize,
}: {
  total: number;
  page: number;
  size: number;
  defaultSize: number;
  locale: Locale;
  onGo: (patch: Patch) => void;
  onSize: (patch: Patch) => void;
}) {
  const pages = pageCount(total, size);
  const tr = (key: string, vars: Record<string, string | number> = {}) => fill(t(locale, key), vars);
  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem(SIZE_KEY));
      const wanted = defaultSize * (SIZE_MULTIPLIERS.includes(stored as 1 | 2 | 4) ? stored : 1);
      const hasSize = new URLSearchParams(window.location.search).has("size");
      if (!hasSize && wanted !== defaultSize && wanted !== size) onSize({ size: wanted });
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (pages <= 1 && size === defaultSize) return null;
  const cur = Math.min(page, pages);
  const nav = "grid size-9 place-items-center rounded-lg border text-sm disabled:opacity-40 max-md:size-11";
  return (
    <nav
      aria-label={tr("list.pagination")}
      className="sticky bottom-0 z-[2] flex items-center justify-between gap-3 border-t bg-background/95 py-2.5 shadow-[0_-8px_16px_-12px_rgba(0,0,0,.25)] backdrop-blur max-md:justify-center"
      data-testid="list-pager"
    >
      <span className="flex-1 text-sm text-muted-foreground max-md:hidden">{tr("list.items", { n: total.toLocaleString(locale) })}</span>
      <span className="flex items-center gap-1">
        <button
          type="button"
          className={cn(nav, "bg-card hover:bg-muted")}
          disabled={cur <= 1}
          aria-label={tr("list.prev")}
          onClick={() => onGo({ page: cur - 1 })}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <span className="md:hidden px-3 text-sm tabular-nums" data-testid="page-compact">
          {tr("list.pageOf", { page: cur, pages })}
        </span>
        <span className="flex items-center gap-1 max-md:hidden">
          {pageNumbers(cur, pages).map((n, i) =>
            n === "…" ? (
              <span key={`gap${i}`} aria-hidden className="px-1 text-muted-foreground">
                …
              </span>
            ) : (
              <button
                key={n}
                type="button"
                aria-label={tr("list.page", { n })}
                aria-current={n === cur ? "page" : undefined}
                onClick={() => onGo({ page: n })}
                className={cn(
                  nav,
                  "min-w-9 px-2 tabular-nums",
                  n === cur ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
                )}
              >
                {n}
              </button>
            ),
          )}
        </span>
        <button
          type="button"
          className={cn(nav, "bg-card hover:bg-muted")}
          disabled={cur >= pages}
          aria-label={tr("list.next")}
          onClick={() => onGo({ page: cur + 1 })}
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </span>
      <select
        aria-label={tr("list.size")}
        value={size}
        onChange={(e) => {
          const next = Number(e.target.value);
          try {
            localStorage.setItem(SIZE_KEY, String(next / defaultSize));
          } catch {}
          onSize({ size: next === defaultSize ? 0 : next });
        }}
        className="ml-auto h-9 max-w-[140px] flex-1 rounded-[10px] border border-input bg-card px-2 text-sm max-md:hidden"
      >
        {SIZE_MULTIPLIERS.map((m) => (
          <option key={m} value={defaultSize * m}>
            {tr("list.perPage", { n: defaultSize * m })}
          </option>
        ))}
      </select>
    </nav>
  );
}
