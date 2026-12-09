import Link from "next/link";
import { cn } from "@/shared/lib";

const outlineButton =
  "inline-flex h-9 shrink-0 items-center justify-center rounded-xl border bg-card px-3 text-sm font-medium hover:bg-muted max-md:h-11";

export function ListGrid({ children, dense, className }: { children: React.ReactNode; dense?: boolean; className?: string }) {
  return (
    <div
      className={cn(
        "grid gap-3",
        dense
          ? "grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]"
          : "grid-cols-1 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]",
        className,
      )}
      data-testid="list-grid"
    >
      {children}
    </div>
  );
}

export function ListRows({ children }: { children: React.ReactNode }) {
  return (
    <ul className="flex flex-col gap-2" data-testid="list-rows">
      {children}
    </ul>
  );
}

export function ListCard({
  kick,
  chip,
  chipTone = "success",
  title,
  sub,
  meta = [],
  href,
  action,
  highlight,
  disabled,
  progress,
}: {
  kick?: string;
  chip?: string;
  chipTone?: "success" | "primary" | "muted";
  title: string;
  sub?: string;
  meta?: string[];
  href: string;
  action?: string;
  highlight?: boolean;
  disabled?: boolean;
  progress?: number;
}) {
  const tones = {
    success: "bg-success/12 text-success",
    primary: "bg-primary/10 text-primary-text",
    muted: "bg-muted text-muted-foreground",
  };
  return (
    <article
      className={cn(
        "relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-[20px] border bg-card py-4 pl-5 pr-4 transition-[transform,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-pop)] before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:bg-primary/40 motion-reduce:transition-none",
        !disabled && "hover:-translate-y-0.5 hover:shadow-card",
        highlight && "border-primary ring-1 ring-primary/30 before:bg-primary",
        disabled && "opacity-55",
      )}
      data-disabled={disabled || undefined}
      data-testid="list-card"
    >
      {(kick || chip) && (
        <div className="flex min-h-6 items-center justify-between gap-2">
          <span className="text-xs font-semibold leading-4 text-muted-foreground">{kick}</span>
          {chip && (
            <span className={cn("inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-medium", tones[chipTone])}>
              {chip}
            </span>
          )}
        </div>
      )}
      <b className="text-base font-semibold leading-6 [overflow-wrap:anywhere]">
        {disabled ? (
          title
        ) : (
          <Link href={href} className="hover:underline">
            {title}
          </Link>
        )}
      </b>
      {sub && <p className="text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]">{sub}</p>}
      {progress !== undefined && (
        <span className="mt-auto block h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
          <i
            className="block h-full rounded-full bg-primary"
            style={{ width: `${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%` }}
          />
        </span>
      )}
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <span className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs leading-4 text-muted-foreground">
          {meta.map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </span>
        {action && !disabled && (
          <Link href={href} className={outlineButton}>
            {action}
          </Link>
        )}
      </div>
    </article>
  );
}

const tagTones = {
  muted: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary-text",
  success: "bg-success/12 text-success",
  warning: "bg-warning/15 text-warning",
};

export type ListTagTone = keyof typeof tagTones;

export function ListTag({ children, tone = "muted" }: { children: React.ReactNode; tone?: ListTagTone }) {
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-medium", tagTones[tone])}>
      {children}
    </span>
  );
}

export function ListRow({
  title,
  sub,
  href,
  tags,
  right,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  href?: string;
  tags?: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <li
      className="flex min-w-0 items-center justify-between gap-3 rounded-[20px] border bg-card px-4 py-3 max-md:flex-col max-md:items-start max-md:gap-2"
      data-testid="list-row"
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <b className="[overflow-wrap:anywhere]">
          {href ? (
            <Link href={href} className="hover:underline">
              {title}
            </Link>
          ) : (
            title
          )}
        </b>
        {sub && <small className="text-[13px] leading-[18px] text-muted-foreground [overflow-wrap:anywhere]">{sub}</small>}
      </div>
      <div className="flex flex-none flex-wrap items-center gap-2">
        {tags}
        {right}
      </div>
    </li>
  );
}
