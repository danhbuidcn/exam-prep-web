import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { cn } from "@/shared/lib";

type Exit = { label: string; href?: string; onClick?: () => void };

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
  titleClassName?: string;
  children?: React.ReactNode;
  below?: React.ReactNode;
  tone?: "default" | "exam";
  alert?: React.ReactNode;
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
