import { ERROR_REASONS, type ErrorReason } from "@exam-prep/shared";
import type { ErrorItem } from "@exam-prep/core";
import { fill, cn } from "@/shared/lib";

const COLORS: Record<ErrorReason, string> = {
  time_out: "bg-destructive",
  unknown_word: "bg-warning",
  trap: "bg-sky-600",
  paraphrase: "bg-violet-600",
};

export function ErrorSummary({ items, tr }: { items: ErrorItem[]; tr: (key: string) => string }) {
  return (
    <section className="space-y-4 rounded-3xl border bg-card p-5">
      <h2 className="text-lg font-semibold">{tr("errLost")}</h2>
      {(["reading", "listening"] as const).map((s) => {
        const own = items.filter((i) => i.skill === s);
        if (!own.length) return null;
        const counts = ERROR_REASONS.map((r) => [r, own.filter((i) => i.reason === r).length] as const);
        const top = [...counts].sort((a, b) => b[1] - a[1])[0];
        return (
          <div key={s} className="space-y-1">
            <p className="font-semibold text-primary-text">{tr(s === "reading" ? "ieltsReading" : "ieltsListening")}</p>
            <div
              className="flex h-3 overflow-hidden rounded-full bg-muted"
              role="img"
              aria-label={counts.map(([r, n]) => `${tr(`errReason_${r}`)} ${n}`).join(", ")}
            >
              {counts
                .filter(([, n]) => n > 0)
                .map(([r, n]) => (
                  <span key={r} className={COLORS[r]} style={{ width: `${(n / own.length) * 100}%` }} />
                ))}
            </div>
            <p className="text-sm text-muted-foreground">
              {fill(tr("errSummary"), { n: top[1], total: own.length, reason: tr(`errReason_${top[0]}`) })}
            </p>
          </div>
        );
      })}
      <ul className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        {ERROR_REASONS.map((r) => (
          <li key={r} className="flex items-center gap-1">
            <span className={cn("size-2 rounded-full", COLORS[r])} />
            {tr(`errReason_${r}`)}
          </li>
        ))}
      </ul>
    </section>
  );
}
