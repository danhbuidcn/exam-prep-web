import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Second row of a take screen: `Câu x/N  ‹ 1 2 … N ›`. The current item is highlighted and answered items carry a
 * tick. Pass `onSelect` to let the learner jump back; without it the row is a read-only progress view.
 */
export function QuestionStrip({
  label,
  count,
  current,
  answered,
  onSelect,
  canSelect,
  className,
}: {
  /** Already-translated `Câu x/N` text. */
  label: string;
  count: number;
  /** 0-based index of the current item. */
  current: number;
  answered?: (index: number) => boolean;
  onSelect?: (index: number) => void;
  /** Limits which items can be jumped to (default: every item when `onSelect` is set). */
  canSelect?: (index: number) => boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 border-t px-3 py-2 sm:px-6", className)}>
      <span className="shrink-0 text-sm font-medium tabular-nums text-muted-foreground">{label}</span>
      <ol className="flex min-w-0 flex-1 gap-1 overflow-x-auto scroll-fade-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {Array.from({ length: count }, (_, i) => {
          const isCurrent = i === current;
          const done = answered?.(i) ?? false;
          const clickable = Boolean(onSelect) && !isCurrent && (canSelect ? canSelect(i) : true);
          const cls = cn(
            "relative flex size-8 shrink-0 items-center justify-center rounded-lg border text-sm tabular-nums transition-colors",
            isCurrent
              ? "border-primary bg-primary font-bold text-primary-foreground"
              : done
                ? "border-success/40 bg-success/10 text-success"
                : "border-input text-muted-foreground",
            clickable && "hover:bg-muted active:scale-95",
          );
          return (
            <li key={i}>
              {onSelect ? (
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => onSelect(i)}
                  aria-current={isCurrent ? "step" : undefined}
                  aria-label={String(i + 1)}
                  className={cn(cls, !clickable && "cursor-default")}
                >
                  {i + 1}
                  {done && !isCurrent ? <Check className="absolute -right-1 -top-1 size-3 rounded-full bg-card" aria-hidden /> : null}
                </button>
              ) : (
                <span aria-current={isCurrent ? "step" : undefined} className={cls}>{i + 1}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
