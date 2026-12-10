"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { ListFilterDef } from "./use-list-nav";

const DEBOUNCE_MS = 250;

export function SearchBox({
  value,
  placeholder,
  locale,
  onChange,
}: {
  value: string;
  placeholder: string;
  locale: Locale;
  onChange: (q: string) => void;
}) {
  const [text, setText] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => setText(value), [value]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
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
        onKeyDown={(e) => {
          if (e.key === "Enter") push(text);
        }}
        className="h-12 w-full rounded-xl border border-input bg-card pl-10 pr-11 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:h-11 md:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          aria-label={t(locale, "list.clearSearch")}
          onClick={() => {
            setText("");
            push("");
          }}
          className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted max-md:size-11"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  );
}

const selectClass =
  "h-11 max-w-[220px] min-w-0 rounded-[10px] border border-input bg-card pl-2.5 pr-7 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:h-9 md:text-sm";

export function FilterControl({
  def,
  value,
  counts,
  locale,
  onPick,
}: {
  def: ListFilterDef;
  value: string;
  counts?: Record<string, number>;
  locale: Locale;
  onPick: (v: string) => void;
}) {
  const options = [{ value: "all", label: t(locale, "list.all") }, ...def.options];
  const countOf = (v: string) => counts?.[v];
  const dead = (v: string) => counts !== undefined && countOf(v) === 0 && v !== value;
  const text = (o: { value: string; label: string }) =>
    countOf(o.value) !== undefined ? `${o.label} · ${countOf(o.value)!.toLocaleString(locale)}` : o.label;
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
                o.value === value
                  ? "bg-card text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]"
                  : "text-muted-foreground hover:text-foreground",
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
          <option key={o.value} value={o.value} disabled={dead(o.value)}>
            {text(o)}
          </option>
        ))}
      </select>
    </div>
  );
}
