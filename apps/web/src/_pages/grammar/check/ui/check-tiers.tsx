import { cn } from "@/shared/lib";

type Props = { tiers: string[]; tierIndex: number; label: string; tr: (key: string) => string };

export function CheckTiers({ tiers, tierIndex, label, tr }: Props) {
  return (
    <div className="flex gap-1 border-t overflow-x-auto scroll-fade-x px-3 py-2 sm:px-6" aria-label={label}>
      {tiers.map((code, i) => (
        <span
          key={code}
          aria-current={i === tierIndex ? "step" : undefined}
          className={cn(
            "min-w-[76px] flex-1 whitespace-nowrap rounded-lg px-2 py-1.5 max-md:min-h-11 text-center text-xs font-semibold",
            i === tierIndex
              ? "bg-primary text-primary-foreground"
              : i < tierIndex
                ? "bg-success/15 text-success"
                : i === tierIndex + 1
                  ? "bg-primary/15 text-primary-text"
                  : "bg-muted text-muted-foreground",
          )}
        >
          {tr(`grammar.tier.${code}`)}
        </span>
      ))}
    </div>
  );
}
