"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { EditDialog } from "./edit-dialog";

export type Option = [value: string, label: string];

/** Options with a ✓ on the chosen one (mockup `.plist` + `.po`). Arrow keys move, Escape calls `onEscape`. */
export function OptionList({
  id,
  options,
  value,
  onPick,
  label,
  onEscape,
  className,
}: {
  id?: string;
  options: Option[];
  value: string;
  onPick: (v: string) => void;
  label: string;
  onEscape?: () => void;
  className?: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]') ?? list.current?.querySelector<HTMLButtonElement>('[role="option"]');
    el?.focus();
  }, []);
  const onKeyDown = (e: React.KeyboardEvent) => {
    const items = Array.from(list.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape" && onEscape) {
      e.preventDefault();
      onEscape();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items[Math.max(0, Math.min(items.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
    }
  };
  return (
    <div ref={list} id={id} role="listbox" aria-label={label} onKeyDown={onKeyDown} className={cn("flex flex-col gap-0.5", className)}>
      {options.map(([v, text]) => {
        const on = v === value;
        return (
          <button
            key={v}
            type="button"
            role="option"
            aria-selected={on}
            onClick={() => onPick(v)}
            className={cn(
              "flex min-h-11 w-full items-center justify-between gap-3 rounded-[10px] px-3.5 py-2 text-left text-[15px] outline-none hover:bg-muted focus-visible:bg-muted max-md:min-h-[52px]",
              on && "bg-primary/10 font-semibold text-primary-text hover:bg-primary/10",
            )}
          >
            <span>{text}</span>
            {on && <CheckIcon className="size-[18px] shrink-0 text-primary-text" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}

/** Drop-down select drawn by us (mockup `.pick` + `.plist.drop`), so it looks the same in every browser and theme. */
export function Picker({
  value,
  options,
  onChange,
  label,
  className,
  align = "right",
}: {
  value: string;
  options: Option[];
  onChange: (v: string) => void;
  label: string;
  className?: string;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = options.find(([v]) => v === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <span
      ref={wrap}
      className={cn("relative inline-flex", className)}
      onKeyDown={(e) => {
        if (e.key === "Tab") setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "group inline-flex h-12 w-full min-w-0 items-center justify-between gap-2.5 rounded-lg border border-input bg-card pl-3 pr-2.5 text-left transition-[border-color,box-shadow]",
          "hover:border-primary/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          "aria-expanded:border-primary aria-expanded:ring-[3px] aria-expanded:ring-primary/20",
        )}
      >
        <span className="truncate">{current ? current[1] : value || "—"}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded:rotate-180" aria-hidden />
      </button>
      {open && (
        <OptionList
          id={listId}
          label={label}
          options={options}
          value={value}
          onEscape={close}
          onPick={(v) => {
            onChange(v);
            close();
          }}
          className={cn(
            "absolute top-[calc(100%+8px)] z-30 max-h-[340px] w-max min-w-full max-w-[340px] overflow-auto rounded-2xl border bg-card p-1.5",
            "shadow-[0_16px_40px_rgba(47,45,51,.16),0_2px_6px_rgba(47,45,51,.06)]",
            align === "right" ? "right-0" : "left-0",
          )}
        />
      )}
    </span>
  );
}

/** Same options in a centre dialog (phone settings). Picking closes the dialog. */
export function PickerDialog({
  open,
  onOpenChange,
  title,
  closeLabel,
  options,
  value,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  closeLabel: string;
  options: Option[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <EditDialog open={open} onOpenChange={onOpenChange} title={title} closeLabel={closeLabel}>
      <OptionList
        label={title}
        options={options}
        value={value}
        onPick={(v) => {
          onChange(v);
          onOpenChange(false);
        }}
      />
    </EditDialog>
  );
}
