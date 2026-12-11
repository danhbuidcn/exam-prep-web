import Link from "next/link";
import { ChevronLeft, List } from "lucide-react";

export function LessonHeader({
  title,
  partLabel,
  pct,
  onOutline,
  tr,
}: {
  title: string;
  partLabel: string;
  pct: number;
  onOutline: () => void;
  tr: (key: string) => string;
}) {
  return (
    <header className="shrink-0 border-b bg-card">
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-4 sm:px-6">
        <Link
          href="/ielts/lessons"
          aria-label={tr("s6.lessons.back")}
          className="flex h-11 shrink-0 items-center gap-1 rounded-full px-2 text-sm font-medium hover:bg-muted"
        >
          <ChevronLeft className="size-5" aria-hidden />
          <span className="hidden sm:inline">{tr("s6.lessons.back")}</span>
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted-foreground">{tr("s6.lessons.tutor")}</p>
          <p className="truncate text-sm font-semibold">{title}</p>
        </div>
        <span className="max-w-[40%] shrink-0 truncate rounded-full bg-muted px-3 py-1 text-xs font-medium">{partLabel}</span>
        <button
          type="button"
          onClick={onOutline}
          aria-label={tr("s6.lessons.outline.open")}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-muted lg:hidden"
        >
          <List className="size-5" aria-hidden />
        </button>
      </div>
      <div className="h-1 bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </header>
  );
}
