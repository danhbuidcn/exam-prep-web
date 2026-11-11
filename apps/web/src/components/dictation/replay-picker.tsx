"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDownIcon, Repeat } from "lucide-react";
import { EditDialog } from "@/components/ui/edit-dialog";
import { OptionList, type Option } from "@/components/ui/picker";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";
import type { GapSetting, ReplaySetting } from "./use-sentence-player";

type Props = {
  replay: ReplaySetting;
  gap: GapSetting;
  replayOptions: [ReplaySetting, string][];
  gapOptions: [GapSetting, string][];
  label: string;
  gapLabel: string;
  closeLabel: string;
  onReplay: (v: ReplaySetting) => void;
  onGap: (v: GapSetting) => void;
  className?: string;
};

/** "🔁 Không ▾": shows the auto-replay choice; opens a list (drop-down, or a centre dialog on phones) with "pause between plays" under it. */
export function ReplayPicker({ replay, gap, replayOptions, gapOptions, label, gapLabel, closeLabel, onReplay, onGap, className }: Props) {
  const [open, setOpen] = useState<"drop" | "dialog" | null>(null);
  const wrap = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = replayOptions.find(([v]) => v === replay)?.[1] ?? replay;

  useEffect(() => {
    if (open !== "drop") return;
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const close = () => {
    setOpen(null);
    button.current?.focus();
  };
  const options = replayOptions as Option[];
  const gapRow = (
    <div className={cn("space-y-2", replay === "0" && "opacity-60")}>
      <p className="text-sm font-medium">{gapLabel}</p>
      <Segmented full label={gapLabel} value={gap} disabled={replay === "0"} options={gapOptions} onChange={onGap} />
    </div>
  );

  return (
    <span ref={wrap} className={cn("relative inline-flex", className)} onKeyDown={(e) => e.key === "Tab" && open === "drop" && setOpen(null)}>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open !== null}
        aria-controls={open === "drop" ? listId : undefined}
        aria-label={`${label}: ${current}`}
        onClick={() => setOpen(open ? null : window.matchMedia("(min-width: 640px)").matches ? "drop" : "dialog")}
        className="group inline-flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-card pl-3 pr-2.5 text-left transition-[border-color,box-shadow] hover:border-primary/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-expanded:border-primary aria-expanded:ring-[3px] aria-expanded:ring-primary/20"
      >
        <Repeat className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="truncate">{current}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-aria-expanded:rotate-180" aria-hidden />
      </button>
      {open === "drop" && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-max min-w-full max-w-[340px] space-y-2 rounded-2xl border bg-card p-1.5 shadow-[0_16px_40px_rgba(47,45,51,.16),0_2px_6px_rgba(47,45,51,.06)]">
          <OptionList id={listId} label={label} options={options} value={replay} onEscape={close} onPick={(v) => onReplay(v as ReplaySetting)} />
          <div className="border-t px-2 pb-2 pt-3">{gapRow}</div>
        </div>
      )}
      <EditDialog open={open === "dialog"} onOpenChange={(o) => !o && setOpen(null)} title={label} closeLabel={closeLabel}>
        <div className="space-y-4">
          <OptionList label={label} options={options} value={replay} onPick={(v) => onReplay(v as ReplaySetting)} />
          {gapRow}
        </div>
      </EditDialog>
    </span>
  );
}
