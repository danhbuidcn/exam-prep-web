import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { cn } from "@/lib/utils";

type Exit = { label: string; href?: string; onClick?: () => void };

/**
 * The shared top bar of every take screen: one row `[‹ exit] [title] … [children]`, plus an optional second
 * row (`below`, e.g. a QuestionStrip). Screens put their own controls (timer, mode picker, submit) in `children`.
 */
export function TakeHeader({
  exit,
  title,
  titleClassName,
  children,
  below,
  tone = "default",
  alert,
  surfaceClassName,
}: {
  exit: Exit;
  title?: React.ReactNode;
  /** Replaces the default visibility (`hidden sm:block`) of the title, e.g. when the row is crowded. */
  titleClassName?: string;
  children?: React.ReactNode;
  below?: React.ReactNode;
  /** `exam` = dark exam band used while a timed mock exam runs. */
  tone?: "default" | "exam";
  alert?: React.ReactNode;
  /** Replaces the default `bg-card` background (outside exam tone). */
  surfaceClassName?: string;
}) {
  const exam = tone === "exam";
  const exitClass = cn(
    "flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-medium transition-colors",
    exam ? "hover:bg-white/15" : "hover:bg-muted",
  );
  const exitContent = (
    <>
      <ChevronLeft className="size-5" aria-hidden />
      <span className="hidden sm:inline">{exit.label}</span>
    </>
  );
  return (
    <header
      className={cn(
        "sticky top-0 z-20 border-b",
        exam ? "border-transparent bg-exam text-exam-foreground" : (surfaceClassName ?? "bg-card"),
      )}
    >
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-4 sm:px-6">
        {exit.href ? (
          <Link href={exit.href} onClick={exit.onClick} aria-label={exit.label} className={exitClass}>
            {exitContent}
          </Link>
        ) : (
          <button type="button" onClick={exit.onClick} aria-label={exit.label} className={exitClass}>
            {exitContent}
          </button>
        )}
        {title ? <p className={cn("min-w-0 truncate text-sm font-semibold", titleClassName ?? "hidden sm:block")}>{title}</p> : null}
        {children}
      </div>
      {alert}
      {below}
    </header>
  );
}
