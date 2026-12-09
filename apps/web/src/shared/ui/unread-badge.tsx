import { cn } from "@/shared/lib";

export function UnreadBadge({ n, className }: { n: number; className?: string }) {
  if (!n) return null;
  return (
    <i
      aria-hidden
      className={cn(
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-semibold not-italic leading-none text-white",
        className,
      )}
    >
      {n > 9 ? "9+" : n}
    </i>
  );
}
