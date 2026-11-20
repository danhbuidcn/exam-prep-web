import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Top bar of the S4 take screens (Writing, Speaking, Impromptu): `[‹ exit] [title] … [children]` + optional second row.
 * Same look as the S2/S3 take header; kept separate so S4 does not depend on its in-flight changes.
 */
export function WsHeader({
  exit,
  title,
  children,
  below,
}: {
  /** `wide`: the label shows on phones too (the road's "‹ Lộ trình", F11). */
  exit: { label: string; href?: string; onClick?: () => void; wide?: boolean };
  title: string;
  children?: React.ReactNode;
  below?: React.ReactNode;
}) {
  const cls = "flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-medium transition-colors hover:bg-muted";
  const inner = (
    <>
      <ChevronLeft className="size-5" aria-hidden />
      <span className={exit.wide ? "inline" : "hidden sm:inline"}>{exit.label}</span>
    </>
  );
  return (
    <header className="sticky top-0 z-20 border-b bg-card">
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-4 sm:px-6">
        {exit.href ? (
          <Link href={exit.href} onClick={exit.onClick} aria-label={exit.label} className={cls}>{inner}</Link>
        ) : (
          <button type="button" onClick={exit.onClick} aria-label={exit.label} className={cls}>{inner}</button>
        )}
        <p className="hidden min-w-0 truncate text-sm font-semibold sm:block">{title}</p>
        <span className="flex-1" />
        {children}
      </div>
      {below}
    </header>
  );
}

/** Small pill tabs used inside the header (Task 1 · Task 2, Part 1 · 2 · 3). */
export function HeaderTabs({ items, label }: { items: { key: string; label: React.ReactNode; active: boolean; disabled?: boolean; onClick?: () => void }[]; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex gap-0.5 rounded-lg bg-muted p-[3px]">
      {items.map((x) => (
        <button
          key={x.key}
          type="button"
          role="tab"
          aria-selected={x.active}
          aria-disabled={x.disabled || undefined}
          disabled={x.disabled}
          onClick={x.onClick}
          className={cn(
            "inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-md px-2.5 text-sm font-medium sm:px-3",
            x.active ? "bg-card text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-muted-foreground",
            x.disabled && "opacity-40",
          )}
        >
          {x.label}
        </button>
      ))}
    </div>
  );
}

export const chip = "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium";
export const card = "rounded-2xl border bg-card p-4 sm:p-5";
export const pillBtn = "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors disabled:opacity-50";
export const primaryBtn = cn(pillBtn, "bg-primary text-primary-foreground hover:bg-primary/85");
export const outlineBtn = cn(pillBtn, "border bg-card font-medium hover:bg-muted");
