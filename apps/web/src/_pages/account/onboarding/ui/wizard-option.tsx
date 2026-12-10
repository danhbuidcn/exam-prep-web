"use client";

import { cn } from "@/shared/lib";

export const GRID = "grid gap-3 sm:grid-cols-2";

export const fill = (text: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce((out, [k, v]) => out.replace(`{${k}}`, String(v)), text);

export function Option({
  on,
  onClick,
  label,
  hint,
  multi,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  hint?: string;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={on}
      onClick={onClick}
      className={cn(
        "rounded-xl border p-4 text-left transition-colors hover:bg-muted",
        on && "border-primary bg-primary/10 ring-1 ring-primary",
      )}
    >
      <span className="block font-medium">{label}</span>
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </button>
  );
}
