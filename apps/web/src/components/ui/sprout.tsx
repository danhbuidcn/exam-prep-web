import "@/components/ui/sprout.css";
import { cn } from "@/lib/utils";

/** Seedling picture for finished/empty screens (mockup "Mint Play"). `warn` = amber, for "almost there". Decorative. */
export function Sprout({ size = 96, tone = "ok", className }: { size?: number; tone?: "ok" | "warn"; className?: string }) {
  const tint = tone === "warn" ? "var(--warning)" : "var(--primary)";
  return (
    <svg className={cn("sprout-pop", className)} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle cx="48" cy="50" r="40" fill={`color-mix(in srgb, ${tint} ${tone === "warn" ? 16 : 18}%, transparent)`} />
      <path d="M22 70h52a4 4 0 0 1 0 8H26a4 4 0 0 1-4-8z" fill="color-mix(in srgb, var(--skill-w) 55%, var(--card))" />
      <path d="M48 70V44" stroke="var(--primary-text)" strokeWidth="4" strokeLinecap="round" />
      <path d="M48 50c-2-12-10-16-20-16 0 10 8 16 20 16zM48 44c2-12 10-18 20-18 0 12-8 18-20 18z" fill={tint} opacity={tone === "warn" ? 0.7 : 1} />
    </svg>
  );
}

/** Six confetti squares that fly out once (900 ms). Put inside a `relative` parent. */
export function Burst() {
  return (
    <div className="burst" aria-hidden="true">
      <i /><i /><i /><i /><i /><i />
    </div>
  );
}
