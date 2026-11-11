import Link from "next/link";
import { ChevronRightIcon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Phone settings group: small caps label + rounded card of rows (mockup `.glabel` + `.lcard`). */
export function ListGroup({ label, children, className }: { label?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className="flex flex-col gap-2">
      {label && <p className="px-1 pt-2 text-xs font-semibold uppercase tracking-[.06em] text-muted-foreground">{label}</p>}
      <div className={cn("overflow-hidden rounded-[20px] border bg-card shadow-[0_4px_12px_rgba(47,45,51,.04)] [&>*:first-child]:border-t-0", className)}>{children}</div>
    </div>
  );
}

/**
 * One phone settings row (mockup `.lrow`): icon chip, label (+ hint), value on the right and a chevron.
 * Renders a button with `onClick`, a link with `href`, else a plain row. `right` replaces value + chevron.
 */
export function ListRow({
  icon: Icon,
  label,
  hint,
  value,
  right,
  onClick,
  href,
  ariaHaspopup,
}: {
  icon: LucideIcon;
  label: string;
  hint?: string;
  value?: string;
  right?: React.ReactNode;
  onClick?: () => void;
  href?: string;
  ariaHaspopup?: "dialog" | "listbox";
}) {
  const action = !!onClick || !!href;
  const inner = (
    <>
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary-text">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[15px] font-medium">{label}</span>
        {hint && <span className="mt-0.5 text-xs text-muted-foreground">{hint}</span>}
      </span>
      {right ?? (
        <>
          {value !== undefined && <span className="max-w-[45%] truncate text-sm text-muted-foreground">{value}</span>}
          {action && <ChevronRightIcon className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />}
        </>
      )}
    </>
  );
  const cls = cn("flex min-h-14 w-full items-center gap-3 border-t px-3 py-2 text-left", action && "hover:bg-foreground/[.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary");
  if (href) return <Link href={href} className={cls}>{inner}</Link>;
  if (onClick) return <button type="button" onClick={onClick} aria-haspopup={ariaHaspopup} className={cls}>{inner}</button>;
  return <div className={cls}>{inner}</div>;
}
