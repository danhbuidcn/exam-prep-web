import { cn } from "@/lib/utils";

const item = "inline-flex min-h-8 items-center whitespace-nowrap rounded-md px-3 font-medium transition-colors max-md:min-h-11 disabled:opacity-50";

/**
 * Pill group (mockup `.seg`). With `value` it is a radio group; without `value` each pill is a plain action button
 * (e.g. "Pause 1 / 7 / 30 days").
 */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  disabled,
  full,
}: {
  value?: T;
  options: [T, string][];
  onChange: (v: T) => void;
  label: string;
  disabled?: boolean;
  /** Stretch to the row width; pills share it equally and may wrap their text. */
  full?: boolean;
}) {
  const radio = value !== undefined;
  return (
    <div role={radio ? "radiogroup" : "group"} aria-label={label} className={cn("gap-0.5 rounded-lg bg-muted p-[3px]", full ? "flex w-full" : "inline-flex")}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role={radio ? "radio" : undefined}
          aria-checked={radio ? value === v : undefined}
          disabled={disabled}
          onClick={() => onChange(v)}
          className={cn(item, full && "flex-1 justify-center whitespace-normal text-center", value === v ? "bg-card text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-muted-foreground hover:text-foreground")}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
