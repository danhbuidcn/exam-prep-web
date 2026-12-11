import Link from "next/link";
import { band, type ImpromptuHistory } from "@/features/writing-speaking";
import { t, type Locale } from "@exam-prep/i18n";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";

export function RecentImpromptu({ recent, locale }: { recent: ImpromptuHistory; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <aside aria-label={tr("writingSpeaking.recent")} className="min-w-0 space-y-2 lg:sticky lg:top-20">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{tr("writingSpeaking.recent")}</h2>
        <Link
          href="/ielts/impromptu/history"
          className="inline-flex min-h-9 items-center text-sm font-medium text-primary-text hover:underline"
        >
          {tr("writingSpeaking.history")}
        </Link>
      </div>
      {recent.length === 0 ? (
        <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">{tr("writingSpeaking.histEmpty")}</p>
      ) : (
        <ul className="space-y-2">
          {recent.map((x) => (
            <li key={x.id}>
              <Link
                href={x.status === "recording" ? `/ielts/impromptu/run/${x.id}` : `/ielts/feedback/speaking/${x.id}`}
                className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 hover:border-primary/50"
              >
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-sm">{x.topic}</b>
                  <span className="text-xs text-muted-foreground">
                    {new Date(x.createdAt).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { timeZone: DEFAULT_TIMEZONE })} · Part{" "}
                    {x.part}
                  </span>
                </span>
                {x.band !== null ? (
                  <b className="text-sm tabular-nums">{band(x.band)}</b>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {x.status === "recording" ? tr("writingSpeaking.unfinished") : tr("writingSpeaking.st.grading")}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
