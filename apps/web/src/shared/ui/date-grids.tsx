import { cn } from "@/shared/lib";

export const isoOf = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
export const dmy = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

export type View = { y: number; m: number; mode: "days" | "months" };

type MonthProps = { view: View; min: string; names: string[]; onPick: (m: number) => void };

export function MonthGrid({ view, min, names, onPick }: MonthProps) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {names.map((name, i) => (
        <button
          key={name}
          type="button"
          disabled={isoOf(view.y, i + 1, 0) < min}
          onClick={() => onPick(i)}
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
}

type DayProps = { view: View; value: string; min: string; today: string; weekdays: string[]; onPick: (iso: string) => void };

export function DayGrid({ view, value, min, today, weekdays, onPick }: DayProps) {
  const offset = (new Date(Date.UTC(view.y, view.m, 1)).getUTCDay() + 6) % 7;
  return (
    <>
      <div className="grid grid-cols-7" aria-hidden="true">
        {weekdays.map((d) => (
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
              onClick={() => onPick(iso)}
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
