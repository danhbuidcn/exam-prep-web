"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";

const isoOf = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
export const dmy = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

type View = { y: number; m: number; mode: "days" | "months" };

export function DatePicker({
  value,
  onChange,
  min,
  today,
  label,
  locale,
  invalid,
  full,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  min: string;
  today: string;
  label: string;
  locale: Locale;
  invalid?: boolean;
  full?: boolean;
  disabled?: boolean;
}) {
  const tr = (key: string) => t(locale, key);
  const [view, setView] = useState<View | null>(null);
  const wrap = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const months = tr("calMonths").split(",");
  const monthsShort = tr("calMonthsShort").split(",");

  useEffect(() => {
    if (!view) return;
    const close = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setView(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [view]);

  const open = () => {
    const base = value && value >= min ? value : min;
    setView({ y: +base.slice(0, 4), m: +base.slice(5, 7) - 1, mode: "days" });
  };
  const move = (delta: number, mode?: View["mode"]) =>
    setView((v) => {
      if (!v) return v;
      let m = v.m + delta;
      let y = v.y;
      while (m < 0) {
        m += 12;
        y--;
      }
      while (m > 11) {
        m -= 12;
        y++;
      }
      if (isoOf(y, m + 1, 0) < min) {
        y = +min.slice(0, 4);
        m = +min.slice(5, 7) - 1;
      }
      return { y, m, mode: mode ?? v.mode };
    });
  const pick = (v: string) => {
    onChange(v);
    setView(null);
    button.current?.focus();
  };

  const navButton = (delta: number, key: string, Icon: typeof ChevronLeftIcon) => (
    <button
      type="button"
      aria-label={tr(key)}
      onClick={() => move(delta)}
      className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <Icon className="size-4" />
    </button>
  );

  let head: React.ReactNode = null;
  let body: React.ReactNode = null;
  if (view?.mode === "months") {
    head = (
      <>
        {navButton(-12, "calPrevYear", ChevronLeftIcon)}
        <b className="flex-1 text-center text-[15px] font-semibold">{view.y}</b>
        {navButton(12, "calNextYear", ChevronRightIcon)}
      </>
    );
    body = (
      <div className="grid grid-cols-3 gap-1.5">
        {monthsShort.map((name, i) => (
          <button
            key={name}
            type="button"
            disabled={isoOf(view.y, i + 1, 0) < min}
            onClick={() => setView({ y: view.y, m: i, mode: "days" })}
            className={cn(
              "h-11 rounded-[10px] hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent",
              i === view.m && "bg-primary font-semibold text-primary-foreground hover:bg-primary",
            )}
          >
            {name}
          </button>
        ))}
      </div>
    );
  } else if (view) {
    const offset = (new Date(Date.UTC(view.y, view.m, 1)).getUTCDay() + 6) % 7;
    head = (
      <>
        {navButton(-1, "calPrevMonth", ChevronLeftIcon)}
        <button
          type="button"
          aria-label={tr("calPickMonth")}
          onClick={() => setView({ ...view, mode: "months" })}
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg font-semibold hover:bg-muted"
        >
          {months[view.m]} {view.y}
          <ChevronDownIcon className="size-3.5" />
        </button>
        {navButton(1, "calNextMonth", ChevronRightIcon)}
      </>
    );
    body = (
      <>
        <div className="grid grid-cols-7" aria-hidden="true">
          {tr("calWeekdays")
            .split(",")
            .map((d) => (
              <span key={d} className="pb-1.5 pt-1 text-center text-xs font-semibold text-muted-foreground">
                {d}
              </span>
            ))}
        </div>
        <div className="grid grid-cols-7 justify-items-center gap-0.5">
          {Array.from({ length: 42 }, (_, i) => {
            const iso = isoOf(view.y, view.m, 1 - offset + i);
            const out = +iso.slice(5, 7) - 1 !== view.m;
            const on = iso === value;
            return (
              <button
                key={iso}
                type="button"
                disabled={iso < min}
                aria-label={dmy(iso)}
                aria-pressed={on || undefined}
                onClick={() => pick(iso)}
                className={cn(
                  "size-9 rounded-full text-sm max-md:size-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  "hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent",
                  out && "text-muted-foreground opacity-55",
                  iso === today && !on && "font-semibold text-primary-text shadow-[inset_0_0_0_1.5px_var(--primary)]",
                  on && "bg-primary font-semibold text-primary-foreground opacity-100 hover:bg-primary",
                )}
              >
                {+iso.slice(8)}
              </button>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <span ref={wrap} className={cn("relative", full ? "block" : "inline-block")}>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        data-full={full}
        disabled={disabled}
        aria-expanded={!!view}
        aria-label={value ? `${label}: ${dmy(value)}` : label}
        onClick={() => (view ? setView(null) : open())}
        className={cn(
          "group inline-flex h-12 min-w-[170px] data-[full=true]:w-full items-center justify-between gap-3 rounded-lg border border-input bg-card px-3 text-left transition-[border-color,box-shadow]",
          "hover:border-primary aria-expanded:border-primary aria-expanded:ring-[3px] aria-expanded:ring-primary/20",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-50 disabled:hover:border-input",
          invalid && "border-destructive",
        )}
      >
        <span className={cn(!value && "text-muted-foreground")}>{value ? dmy(value) : "dd/mm/yyyy"}</span>
        <CalendarIcon className="size-[18px] shrink-0 text-muted-foreground group-hover:text-primary-text group-aria-expanded:text-primary-text" />
      </button>
      {view && (
        <div
          role="dialog"
          aria-label={label}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setView(null);
              button.current?.focus();
            }
          }}
          className={cn(
            "z-30 rounded-[14px] border p-3 font-normal",
            full
              ? "mt-2 w-full bg-secondary"
              : "absolute right-0 top-[calc(100%+8px)] w-[296px] bg-card shadow-[0_12px_32px_rgba(47,45,51,.18)] max-md:left-0 max-md:right-auto",
          )}
        >
          <div className="mb-2 flex items-center justify-between gap-1">{head}</div>
          {body}
          <div className="mt-2 flex justify-between border-t pt-2">
            <button type="button" onClick={() => pick(today)} className="min-h-9 rounded-lg px-2 text-muted-foreground hover:bg-muted">
              {tr("calToday")}
            </button>
            <button
              type="button"
              disabled={!value}
              onClick={() => pick("")}
              className="min-h-9 rounded-lg px-2 text-muted-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            >
              {tr("calClear")}
            </button>
          </div>
        </div>
      )}
    </span>
  );
}
