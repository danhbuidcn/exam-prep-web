"use client";

import { useRouter } from "next/navigation";
import type { StatsRange } from "@exam-prep/core";
import { t, type Locale } from "@exam-prep/i18n";

// Local list: importing STATS_RANGES from core would pull node:crypto into the client bundle.
const RANGES: readonly StatsRange[] = ["week", "month", "3m", "6m", "all"];

export function StatsRangeSelect({ range, locale }: { range: StatsRange; locale: Locale }) {
  const router = useRouter();
  return (
    <select
      value={range}
      onChange={(e) => router.push(`/ielts/stats?range=${e.target.value}`)}
      aria-label={t(locale, "stats.title")}
      className="min-h-11 w-full rounded-full border border-border bg-card px-4 text-sm font-medium"
      data-testid="stats-range"
    >
      {RANGES.map((r) => (
        <option key={r} value={r}>
          {t(locale, `stats.range.${r}`)}
        </option>
      ))}
    </select>
  );
}
