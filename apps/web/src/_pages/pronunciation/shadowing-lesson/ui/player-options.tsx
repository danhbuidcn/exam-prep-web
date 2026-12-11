"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { REPEATS, SPEEDS, WAITS, type Options, type Wait } from "../model/player-types";

export function PlayerOptions({
  open,
  onOpenChange,
  opts,
  setOptions,
  locale,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  opts: Options;
  setOptions: (next: Options) => void;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{tr("shadowing.options")}</DialogTitle>
        </DialogHeader>
        <OptionRow
          label={tr("shadowing.speed")}
          values={SPEEDS.map((v) => [String(v), `${v}×`])}
          value={String(opts.speed)}
          onChange={(v) => setOptions({ ...opts, speed: Number(v) })}
        />
        <OptionRow
          label={tr("shadowing.repeat")}
          values={REPEATS.map((v) => [String(v), `×${v}`])}
          value={String(opts.rep)}
          onChange={(v) => setOptions({ ...opts, rep: Number(v) })}
        />
        <OptionRow
          label={tr("shadowing.wait.label")}
          values={WAITS.map((v) => [v, v === "off" || v === "hand" ? tr(`shadowing.wait.${v}`) : `${v}s`])}
          value={opts.wait}
          onChange={(v) => setOptions({ ...opts, wait: v as Wait })}
        />
        <p className="text-xs text-muted-foreground">{tr("shadowing.optsLocal")}</p>
      </DialogContent>
    </Dialog>
  );
}

function OptionRow({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: [string, string][];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
        {values.map(([v, text]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            onClick={() => onChange(v)}
            className={cn(
              "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm font-medium max-md:min-h-11",
              value === v ? "border-primary bg-primary/10 text-primary-text" : "bg-card hover:border-primary/60",
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
